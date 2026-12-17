"use client";

import { RawMaterialLot, ToolItem } from "@/types/mesh";
import { initialMaterialLots, initialToolItems } from "./mock-data";
import { SyncEngine } from "./sync-engine";

const STORAGE_KEY = "mesh_inventory_store_v1";

type Listener = () => void;

class InventoryStoreService {
  private materialLots: RawMaterialLot[] = [];
  private toolItems: ToolItem[] = [];
  private listeners: Set<Listener> = new Set();
  private initialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.materialLots = parsed.materialLots || [...initialMaterialLots];
        this.toolItems = parsed.toolItems || [...initialToolItems];
      } else {
        this.materialLots = [...initialMaterialLots];
        this.toolItems = [...initialToolItems];
      }
    } catch {
      this.materialLots = [...initialMaterialLots];
      this.toolItems = [...initialToolItems];
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          materialLots: this.materialLots,
          toolItems: this.toolItems,
        })
      );
    } catch (err) {
      console.error("Failed to persist inventory store:", err);
    }
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // RAW MATERIAL LOTS
  public getMaterialLots(): RawMaterialLot[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.materialLots;
  }

  public addMaterialLot(lot: Omit<RawMaterialLot, "id">): RawMaterialLot {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const newLot: RawMaterialLot = {
      ...lot,
      id: `lot-${Date.now().toString().slice(-4)}`,
    };
    this.materialLots = [newLot, ...this.materialLots];
    this.persist();
    SyncEngine.enqueueOrPush("raw_material_lots", "insert", newLot);
    this.notify();
    return newLot;
  }

  public releaseQuarantine(lotId: string, approvedBy: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.materialLots = this.materialLots.map((l) => {
      if (l.id === lotId) {
        return {
          ...l,
          status: "active" as const,
          storageBin: "Rack B-01 (Released to Active Production)",
          qcApprovedBy: approvedBy,
        };
      }
      return l;
    });
    this.persist();
    SyncEngine.enqueueOrPush("raw_material_lots", "update", { id: lotId, status: "active", approvedBy });
    this.notify();
  }

  // TOOLING
  public getToolItems(): ToolItem[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.toolItems;
  }

  public addToolItem(tool: Omit<ToolItem, "id">): ToolItem {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const newTool: ToolItem = {
      ...tool,
      id: `tool-${Date.now().toString().slice(-4)}`,
    };
    this.toolItems = [newTool, ...this.toolItems];
    this.persist();
    SyncEngine.enqueueOrPush("tool_items", "insert", newTool);
    this.notify();
    return newTool;
  }

  public decrementToolStock(toolIdentifier: string, qty: number = 1): boolean {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const normalized = toolIdentifier.trim();
    const extractedCode = normalized.includes(" - ") ? normalized.split(" - ")[0].trim() : normalized;
    let matched = false;

    this.toolItems = this.toolItems.map((t) => {
      if (
        t.toolCode === normalized ||
        t.id === normalized ||
        t.toolCode === extractedCode ||
        t.name === normalized ||
        normalized.startsWith(`${t.toolCode} `)
      ) {
        matched = true;
        const newStock = Math.max(0, t.qtyInStock - qty);
        return {
          ...t,
          qtyInStock: newStock,
          qtyInUse: t.qtyInUse + qty,
        };
      }
      return t;
    });

    if (matched) {
      this.persist();
      SyncEngine.enqueueOrPush("tool_items", "update", { toolCode: extractedCode, qtyDecremented: qty });
      this.notify();
    }
    return matched;
  }

  public indexInsert(toolId: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.toolItems = this.toolItems.map((t) => {
      if (t.id === toolId) {
        return {
          ...t,
          lifeCycleUsageHours: 0,
        };
      }
      return t;
    });
    this.persist();
    SyncEngine.enqueueOrPush("tool_items", "update", { id: toolId, lifeCycleReset: true });
    this.notify();
  }
}

export const InventoryStore = new InventoryStoreService();
