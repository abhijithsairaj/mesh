"use client";

import { SyncEngine } from "./sync-engine";

export type CapaStage =
  | "containment"
  | "root_cause"
  | "action_plan"
  | "effectiveness_check"
  | "closed";

export interface CapaRecord {
  id: string;
  capaNumber: string;
  title: string;
  linkedNcrNumber?: string;
  linkedRuncardId?: string;
  stage: CapaStage;
  containmentAction: string;
  fiveWhyRootCause: string;
  correctiveActionPlan: string;
  effectivenessResult?: string;
  owner: string;
  dueDate: string;
  createdAt: string;
  closedAt?: string;
}

const STORAGE_KEY = "mesh_capa_store_v1";

const initialCapaRecords: CapaRecord[] = [
  {
    id: "capa-01",
    capaNumber: "CAPA-2026-014",
    title: "Pedicle Screw Hex Socket Chamfer Burr Mitigation",
    linkedNcrNumber: "NCR-2026-088",
    linkedRuncardId: "RC-2026-002",
    stage: "action_plan",
    containmentAction: "100% 20x stereo microscope inspection on Lot LOT-TI-26-881; quarantined 2 pcs.",
    fiveWhyRootCause: "Why1: Burr at socket edge -> Why2: Micro end mill wear after 140 cycles -> Why3: Par life threshold set to 200 cycles without tool-life lockout.",
    correctiveActionPlan: "Reduce micro end mill max life to 120 cycles in Tool Crib and add deburring verification step.",
    owner: "M. Faisal (Lead)",
    dueDate: "2026-12-18",
    createdAt: "2026-11-28",
  },
  {
    id: "capa-02",
    capaNumber: "CAPA-2026-015",
    title: "Passivation Bath Nitric Concentration Drift",
    linkedRuncardId: "RC-2026-001",
    stage: "effectiveness_check",
    containmentAction: "Re-ran ASTM F86 immersion cycle for Batch PASS-2026-09.",
    fiveWhyRootCause: "Manual titration logged once per week instead of per batch.",
    correctiveActionPlan: "Require Brix/acid concentration entry before batch sign-off in Cleaning & Passivation module.",
    effectivenessResult: "3 consecutive batches passed copper sulfate test with zero corrosion.",
    owner: "Director Swaminathan",
    dueDate: "2026-12-12",
    createdAt: "2026-11-20",
  },
];

type Listener = () => void;

class CapaStoreService {
  private records: CapaRecord[] = [];
  private listeners: Set<Listener> = new Set();
  private initialized = false;

  private init() {
    if (this.initialized) return;
    this.initialized = true;
    if (typeof window === "undefined") {
      this.records = [...initialCapaRecords];
      return;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      this.records = saved ? JSON.parse(saved) : [...initialCapaRecords];
    } catch {
      this.records = [...initialCapaRecords];
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.records));
    } catch (err) {
      console.error("Failed to persist CAPA store:", err);
    }
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: Listener): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getRecords(): CapaRecord[] {
    this.init();
    return [...this.records];
  }

  public addCapa(data: Omit<CapaRecord, "id" | "capaNumber" | "createdAt" | "stage">): CapaRecord {
    this.init();
    const num = `CAPA-2026-${String(this.records.length + 16).padStart(3, "0")}`;
    const rec: CapaRecord = {
      ...data,
      id: `capa-${Date.now().toString().slice(-4)}`,
      capaNumber: num,
      stage: "containment",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    this.records = [rec, ...this.records];
    this.persist();
    SyncEngine.enqueueOrPush("capa_records", "insert", rec);
    this.notify();
    return rec;
  }

  public advanceStage(id: string, effectivenessResult?: string): void {
    this.init();
    const order: CapaStage[] = [
      "containment",
      "root_cause",
      "action_plan",
      "effectiveness_check",
      "closed",
    ];
    this.records = this.records.map((r) => {
      if (r.id !== id) return r;
      const idx = order.indexOf(r.stage);
      const next = idx < order.length - 1 ? order[idx + 1] : "closed";
      const updated: CapaRecord = {
        ...r,
        stage: next,
        effectivenessResult: effectivenessResult || r.effectivenessResult,
        closedAt: next === "closed" ? new Date().toISOString().slice(0, 10) : r.closedAt,
      };
      SyncEngine.enqueueOrPush("capa_records", "update", updated);
      return updated;
    });
    this.persist();
    this.notify();
  }
}

export const CapaStore = new CapaStoreService();
