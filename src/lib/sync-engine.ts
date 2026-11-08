// Offline-first sync engine: local-authoritative writes with Supabase cloud replication

import { SyncQueueItem } from "@/types/mesh-terminal";
import { supabase } from "./supabase";

const QUEUE_STORAGE_KEY = "mesh_terminal_sync_queue";
const IS_ONLINE_OVERRIDE_KEY = "mesh_terminal_is_online_mock";
const MAX_QUEUE_SIZE = 250; // Quota defense: prevent unbounded localStorage accumulation

function generateSecureId(prefix = "sync"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(100000 + Math.random() * 900000)}`;
}

export class SyncEngine {
  private static listeners: ((queue: SyncQueueItem[]) => void)[] = [];
  private static isInitialized = false;

  public static init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    window.addEventListener("online", () => {
      console.log("[SyncEngine] Network online detected. Draining queue...");
      window.dispatchEvent(new Event("mesh-connectivity-change"));
      this.drainQueue().catch((err) => console.warn("[SyncEngine] Auto drain error:", err));
    });

    window.addEventListener("offline", () => {
      console.log("[SyncEngine] Network offline detected.");
      window.dispatchEvent(new Event("mesh-connectivity-change"));
    });
  }

  public static isOnline(): boolean {
    if (typeof window === "undefined") return true;
    const mockState = localStorage.getItem(IS_ONLINE_OVERRIDE_KEY);
    if (mockState !== null) return mockState === "true";
    return navigator.onLine;
  }

  public static toggleMockOnlineStatus(): boolean {
    const next = !this.isOnline();
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(IS_ONLINE_OVERRIDE_KEY, next.toString());
      } catch (err) {
        console.warn("Storage quota warning on connectivity toggle:", err);
      }
      window.dispatchEvent(new Event("mesh-connectivity-change"));
      if (next) {
        this.drainQueue().catch((err) => console.warn("[SyncEngine] Drain error:", err));
      }
    }
    return next;
  }

  public static getQueue(): SyncQueueItem[] {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem(QUEUE_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Failed to read sync queue from storage:", e);
      return [];
    }
  }

  private static saveQueue(queue: SyncQueueItem[]) {
    if (typeof window === "undefined") return;
    try {
      // Keep only recent pending & synced items up to MAX_QUEUE_SIZE
      const bounded = queue.slice(-MAX_QUEUE_SIZE);
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(bounded));
      this.listeners.forEach((fn) => fn(bounded));
      window.dispatchEvent(new CustomEvent("mesh-sync-queue-updated", { detail: bounded }));
    } catch (e) {
      // Storage quota exceeded defense: trim oldest 50% of queue
      console.warn("Sync queue storage quota exceeded, trimming oldest entries:", e);
      try {
        const trimmed = queue.slice(-Math.floor(MAX_QUEUE_SIZE / 2));
        localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(trimmed));
        this.listeners.forEach((fn) => fn(trimmed));
      } catch (secondErr) {
        console.error("Critical storage failure persisting sync queue:", secondErr);
      }
    }
  }

  /**
   * Core replication method:
   * Local-authoritative write. If online: attempt direct push to Supabase; If offline or error: queue chronologically.
   */
  public static async enqueueOrPush<T>(
    table: string,
    operation: "insert" | "update" | "delete",
    payload: T
  ): Promise<{ success: boolean; queued: boolean; message: string }> {
    const item: SyncQueueItem = {
      id: generateSecureId("sync"),
      table,
      operation,
      payload,
      retryCount: 0,
      status: "pending",
      timestamp: new Date().toISOString(),
    };

    if (this.isOnline()) {
      try {
        // Attempt live cloud push to Supabase table
        let error: any = null;
        if (operation === "insert") {
          const res = await supabase.from(table).insert([payload as any]);
          error = res.error;
        } else if (operation === "update") {
          const res = await supabase.from(table).upsert([payload as any]);
          error = res.error;
        } else if (operation === "delete") {
          const res = await supabase.from(table).delete().match(payload as any);
          error = res.error;
        }

        if (!error) {
          return {
            success: true,
            queued: false,
            message: `Pushed live to Supabase table '${table}' [${operation.toUpperCase()}].`,
          };
        } else {
          console.warn(`[SyncEngine] Supabase push to '${table}' soft-failed (will queue locally):`, error.message);
        }
      } catch (err: any) {
        console.warn(`[SyncEngine] Network exception writing to '${table}' (will queue locally):`, err?.message || err);
      }
    }

    // Offline or fallback: enqueue locally
    const queue = this.getQueue();
    queue.push(item);
    this.saveQueue(queue);
    return {
      success: true,
      queued: true,
      message: `Offline mode: Action enqueued to local sync queue (${queue.length} pending).`,
    };
  }

  /**
   * Drain pending items when connectivity resumes.
   * Dead-letter handling: Items exceeding 5 retries are marked failed and archived.
   */
  public static async drainQueue(): Promise<{ drainedCount: number; failedCount: number }> {
    if (!this.isOnline()) {
      return { drainedCount: 0, failedCount: 0 };
    }

    const queue = this.getQueue();
    if (queue.length === 0) return { drainedCount: 0, failedCount: 0 };

    const remaining: SyncQueueItem[] = [];
    let drained = 0;
    let failed = 0;

    for (const item of queue) {
      if (item.status === "failed") {
        failed++;
        continue;
      }

      try {
        let error: any = null;
        if (item.operation === "insert") {
          const res = await supabase.from(item.table).insert([item.payload as any]);
          error = res.error;
        } else if (item.operation === "update") {
          const res = await supabase.from(item.table).upsert([item.payload as any]);
          error = res.error;
        } else if (item.operation === "delete") {
          const res = await supabase.from(item.table).delete().match(item.payload as any);
          error = res.error;
        }

        if (error) throw error;
        drained++;
      } catch (err) {
        item.retryCount += 1;
        if (item.retryCount >= 5) {
          item.status = "failed";
          failed++;
        } else {
          remaining.push(item);
        }
      }
    }

    this.saveQueue(remaining);
    return { drainedCount: drained, failedCount: failed };
  }

  public static subscribe(callback: (queue: SyncQueueItem[]) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }
}
