// Offline-first sync engine: local-authoritative writes with enqueueOrPush

import { SyncQueueItem } from "@/types/mesh-terminal";

const QUEUE_STORAGE_KEY = "mesh_terminal_sync_queue";
const IS_ONLINE_OVERRIDE_KEY = "mesh_terminal_is_online_mock";

export class SyncEngine {
  private static listeners: ((queue: SyncQueueItem[]) => void)[] = [];

  public static isOnline(): boolean {
    if (typeof window === "undefined") return true;
    const mockState = localStorage.getItem(IS_ONLINE_OVERRIDE_KEY);
    if (mockState !== null) return mockState === "true";
    return navigator.onLine;
  }

  public static toggleMockOnlineStatus(): boolean {
    const next = !this.isOnline();
    if (typeof window !== "undefined") {
      localStorage.setItem(IS_ONLINE_OVERRIDE_KEY, next.toString());
      window.dispatchEvent(new Event("mesh-connectivity-change"));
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
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
      this.listeners.forEach((fn) => fn(queue));
      window.dispatchEvent(new CustomEvent("mesh-sync-queue-updated", { detail: queue }));
    } catch (e) {
      console.error("Failed to persist sync queue:", e);
    }
  }

  /**
   * Core replication method:
   * Local-authoritative write. If online: direct push; If offline: queue chronologically.
   */
  public static async enqueueOrPush<T>(
    table: string,
    operation: "insert" | "update" | "delete",
    payload: T
  ): Promise<{ success: boolean; queued: boolean; message: string }> {
    const item: SyncQueueItem = {
      id: `sync-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      table,
      operation,
      payload,
      retryCount: 0,
      status: "pending",
      timestamp: new Date().toISOString(),
    };

    if (this.isOnline()) {
      // Simulate real-time fan-out
      return {
        success: true,
        queued: false,
        message: `Directly pushed to table '${table}' [${operation.toUpperCase()}].`,
      };
    } else {
      // Offline fallback: enqueue
      const queue = this.getQueue();
      queue.push(item);
      this.saveQueue(queue);
      return {
        success: true,
        queued: true,
        message: `Offline mode: Action enqueued to local sync queue (${queue.length} pending).`,
      };
    }
  }

  /**
   * Drain pending items when connectivity resumes.
   */
  public static async drainQueue(): Promise<{ drainedCount: number }> {
    const queue = this.getQueue();
    if (queue.length === 0) return { drainedCount: 0 };

    const remaining: SyncQueueItem[] = [];
    let drained = 0;

    for (const item of queue) {
      try {
        // Mock server push
        drained++;
      } catch (err) {
        item.retryCount += 1;
        if (item.retryCount >= 5) {
          item.status = "failed";
        }
        remaining.push(item);
      }
    }

    this.saveQueue(remaining);
    return { drainedCount: drained };
  }

  public static subscribe(callback: (queue: SyncQueueItem[]) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }
}
