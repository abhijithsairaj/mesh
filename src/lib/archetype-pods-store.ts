"use client";

import {
  TechPack,
  CMTStage,
  CostingEntry,
  CreatorRequest,
  SampleRequest,
  RunOfShowCue,
  RosterEntry,
  VendorRoutingRecord,
  BudgetLine,
  StockItem,
  POSOrder,
  ShiftHandoff,
  ChecklistItem,
} from "@/types/mesh-terminal";
import {
  initialCMTStages,
  initialCreatorRequests,
  initialSampleRequests,
  initialRunOfShowCues,
  initialRosterEntries,
  initialVendorRouting,
  initialBudgetLines,
  initialStockItems,
  initialPOSOrders,
  initialShiftHandoffs,
  initialChecklists,
} from "./terminal-mock-data";
import { SyncEngine } from "./sync-engine";

const STORAGE_KEY = "mesh_archetype_pods_v1";

type Listener = () => void;

class ArchetypePodsStoreService {
  // Apparel Pod
  private cmtStages: CMTStage[] = [];
  private creatorRequests: CreatorRequest[] = [];
  private samples: SampleRequest[] = [];

  // Events Pod
  private cues: RunOfShowCue[] = [];
  private roster: RosterEntry[] = [];
  private vendors: VendorRoutingRecord[] = [];
  private budget: BudgetLine[] = [];

  // Hospitality Pod
  private stockItems: StockItem[] = [];
  private posOrders: POSOrder[] = [];
  private handoffs: ShiftHandoff[] = [];
  private checklists: ChecklistItem[] = [];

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
        this.cmtStages = parsed.cmtStages || [...initialCMTStages];
        this.creatorRequests = parsed.creatorRequests || [...initialCreatorRequests];
        this.samples = parsed.samples || [...initialSampleRequests];

        this.cues = parsed.cues || [...initialRunOfShowCues];
        this.roster = parsed.roster || [...initialRosterEntries];
        this.vendors = parsed.vendors || [...initialVendorRouting];
        this.budget = parsed.budget || [...initialBudgetLines];

        this.stockItems = parsed.stockItems || [...initialStockItems];
        this.posOrders = parsed.posOrders || [...initialPOSOrders];
        this.handoffs = parsed.handoffs || [...initialShiftHandoffs];
        this.checklists = parsed.checklists || [...initialChecklists];
      } else {
        this.loadDefaults();
      }
    } catch {
      this.loadDefaults();
    }
  }

  private loadDefaults() {
    this.cmtStages = [...initialCMTStages];
    this.creatorRequests = [...initialCreatorRequests];
    this.samples = [...initialSampleRequests];

    this.cues = [...initialRunOfShowCues];
    this.roster = [...initialRosterEntries];
    this.vendors = [...initialVendorRouting];
    this.budget = [...initialBudgetLines];

    this.stockItems = [...initialStockItems];
    this.posOrders = [...initialPOSOrders];
    this.handoffs = [...initialShiftHandoffs];
    this.checklists = [...initialChecklists];
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cmtStages: this.cmtStages,
          creatorRequests: this.creatorRequests,
          samples: this.samples,
          cues: this.cues,
          roster: this.roster,
          vendors: this.vendors,
          budget: this.budget,
          stockItems: this.stockItems,
          posOrders: this.posOrders,
          handoffs: this.handoffs,
          checklists: this.checklists,
        })
      );
    } catch (err) {
      console.error("Failed to persist archetype pods store:", err);
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // APPAREL
  public getCMTStages(): CMTStage[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.cmtStages;
  }

  public getSamples(): SampleRequest[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.samples;
  }

  public getCreatorRequests(): CreatorRequest[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.creatorRequests;
  }

  public advanceCMTStage(stageId: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    this.cmtStages = this.cmtStages.map((s) => {
      if (s.id === stageId) {
        return {
          ...s,
          completedUnits: s.targetUnits - s.scrapUnits,
          status: "completed" as const,
          completedAt: nowStr,
        };
      }
      return s;
    });
    this.persist();
    SyncEngine.enqueueOrPush("cmt_stages", "update", { id: stageId, status: "completed" });
  }

  // EVENTS
  public getCues(): RunOfShowCue[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.cues;
  }

  public getRoster(): RosterEntry[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.roster;
  }

  public getVendors(): VendorRoutingRecord[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.vendors;
  }

  public getBudget(): BudgetLine[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.budget;
  }

  public takeCueLive(cueId: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.cues = this.cues.map((c) => {
      if (c.id === cueId) return { ...c, status: "live" as const };
      if (c.status === "live") return { ...c, status: "done" as const };
      return c;
    });
    this.persist();
    SyncEngine.enqueueOrPush("event_cues", "update", { id: cueId, status: "live" });
  }

  // HOSPITALITY
  public getStockItems(): StockItem[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.stockItems;
  }

  public getPOSOrders(): POSOrder[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.posOrders;
  }

  public getHandoffs(): ShiftHandoff[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.handoffs;
  }

  public getChecklists(): ChecklistItem[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.checklists;
  }

  public addPOSOrder(order: POSOrder): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.posOrders = [order, ...this.posOrders];
    this.persist();
    SyncEngine.enqueueOrPush("pos_orders", "insert", order);
  }

  public toggleChecklistItem(id: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.checklists = this.checklists.map((c) => (c.id === id ? { ...c, isCompleted: !c.isCompleted } : c));
    this.persist();
    SyncEngine.enqueueOrPush("hospitality_checklists", "update", { id });
  }
}

export const ArchetypePodsStore = new ArchetypePodsStoreService();
