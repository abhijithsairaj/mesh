"use client";

import {
  Machine,
  Runcard,
  InspectionLog,
  NCRRecord,
} from "@/types/mesh";
import {
  ItemRequest,
  MachineFault,
  ElectronicSignatureRecord,
} from "@/types/mesh-terminal";
import {
  initialMachines,
  initialRuncards,
  initialInspectionLogs,
  initialNCRRecords,
} from "./mock-data";
import {
  initialItemRequests,
  initialMachineFaults,
} from "./mesh-store-initial";
import { SyncEngine } from "./sync-engine";
import { MeshRealtime } from "./mesh-realtime";
import { handleRecordInspection, handleRecordSignature } from "./mesh-inspection-actions";

export interface MeshStoreState {
  machines: Machine[];
  runcards: Runcard[];
  ncrs: NCRRecord[];
  inspectionLogs: InspectionLog[];
  itemRequests: ItemRequest[];
  machineFaults: MachineFault[];
  auditSignatures: ElectronicSignatureRecord[];
}

const STORAGE_KEY = "mesh_terminal_store_v1";

export class MeshStore {
  private static listeners: Set<() => void> = new Set();
  private static cachedState: MeshStoreState | null = null;
  private static hasStorageListener = false;

  private static getInitialState(): MeshStoreState {
    return {
      machines: initialMachines,
      runcards: initialRuncards,
      ncrs: initialNCRRecords,
      inspectionLogs: initialInspectionLogs,
      itemRequests: initialItemRequests,
      machineFaults: initialMachineFaults,
      auditSignatures: [],
    };
  }

  /**
   * Initializes Supabase Realtime subscriptions to listen to floor changes across tablets.
   */
  public static initRealtime() {
    MeshRealtime.init({
      applyRemoteMachineUpdate: (machineId, eventType) => {
        const state = this.getState();
        const updated = state.machines.map((m) => {
          if (m.id === machineId || m.code === machineId) {
            return {
              ...m,
              status: eventType === "fault" ? ("maintenance" as const) : eventType === "end_of_cycle" ? ("idle" as const) : m.status,
            };
          }
          return m;
        });
        this.saveState({ ...state, machines: updated });
      },
      applyRemoteNcrInsert: (ncr) => {
        const state = this.getState();
        if (state.ncrs.some((n) => n.id === ncr.id)) return;
        this.saveState({ ...state, ncrs: [ncr, ...state.ncrs] });
      },
      applyRemoteInspectionInsert: (log) => {
        const state = this.getState();
        if (state.inspectionLogs.some((l) => l.id === log.id)) return;
        this.saveState({ ...state, inspectionLogs: [log, ...state.inspectionLogs] });
      },
    });
  }

  public static getState(): MeshStoreState {
    if (this.cachedState) return this.cachedState;

    if (typeof window === "undefined") {
      return this.getInitialState();
    }

    if (!this.hasStorageListener) {
      this.hasStorageListener = true;
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            this.cachedState = JSON.parse(e.newValue);
            this.listeners.forEach((fn) => fn());
          } catch {
            // ignore
          }
        }
      });
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.cachedState = JSON.parse(stored);
        return this.cachedState!;
      }
    } catch (e) {
      console.warn("Error reading MeshStore from localStorage:", e);
    }

    const initial = this.getInitialState();
    this.saveState(initial);
    return initial;
  }

  public static saveState(state: MeshStoreState) {
    this.cachedState = state;
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Storage quota warning in MeshStore:", e);
    }

    this.listeners.forEach((fn) => fn());
    window.dispatchEvent(new CustomEvent("mesh-store-updated", { detail: state }));
  }

  public static subscribe(callback: () => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  // ═══════════════════════════════════════════════════════════
  // MACHINES & FAULT MANAGEMENT
  // ═══════════════════════════════════════════════════════════

  public static getMachines(): Machine[] {
    return this.getState().machines;
  }

  public static updateMachineStatus(
    machineId: string,
    status: Machine["status"],
    operatorName?: string
  ) {
    const state = this.getState();
    const updated = state.machines.map((m) => {
      if (m.id === machineId) {
        return {
          ...m,
          status,
          ...(operatorName ? { currentOperator: operatorName } : {}),
        };
      }
      return m;
    });

    this.saveState({ ...state, machines: updated });
    SyncEngine.enqueueOrPush("machines", "update", { machineId, status, operatorName });
  }

  public static updateMachineTelemetry(
    machineId: string,
    data: { coolantBrix?: number; dielectricResistivity?: number }
  ) {
    const state = this.getState();
    const updated = state.machines.map((m) => {
      if (m.id === machineId) {
        return {
          ...m,
          ...(data.coolantBrix !== undefined ? { lastCoolantRefractometerBrix: data.coolantBrix } : {}),
          ...(data.dielectricResistivity !== undefined ? { lastDielectricResistivityMOhm: data.dielectricResistivity } : {}),
        };
      }
      return m;
    });

    this.saveState({ ...state, machines: updated });
    SyncEngine.enqueueOrPush("machines", "update", { machineId, ...data });
  }

  public static flagMachineFault(
    machineId: string,
    machineCode: string,
    category: MachineFault["category"],
    severity: MachineFault["severity"],
    description: string,
    flaggedBy: string
  ): MachineFault {
    const haltTriggered = severity === "critical_halt";
    const fault: MachineFault = {
      id: `flt-${Date.now().toString().slice(-4)}`,
      machineId,
      machineCode,
      category,
      severity,
      description,
      flaggedBy,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
      haltTriggered,
      status: "open",
    };

    const state = this.getState();
    const machines = state.machines.map((m) => {
      if (m.id === machineId && haltTriggered) {
        return { ...m, status: "maintenance" as const };
      }
      return m;
    });

    this.saveState({
      ...state,
      machines,
      machineFaults: [fault, ...state.machineFaults],
    });

    SyncEngine.enqueueOrPush("machine_faults", "insert", fault);
    return fault;
  }

  public static clearMachineFault(faultId: string, clearedBy: string) {
    const state = this.getState();
    let haltedMachineId: string | null = null;

    const faults = state.machineFaults.map((f) => {
      if (f.id === faultId) {
        if (f.haltTriggered) haltedMachineId = f.machineId;
        return {
          ...f,
          status: "cleared" as const,
          clearedBy,
          clearedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
        };
      }
      return f;
    });

    const machines = state.machines.map((m) => {
      if (m.id === haltedMachineId && m.status === "maintenance") {
        return { ...m, status: "idle" as const };
      }
      return m;
    });

    this.saveState({ ...state, machineFaults: faults, machines });
    SyncEngine.enqueueOrPush("machine_faults", "update", { faultId, clearedBy, status: "cleared" });
  }

  // ═══════════════════════════════════════════════════════════
  // ITEM REQUESTS
  // ═══════════════════════════════════════════════════════════

  public static getItemRequests(): ItemRequest[] {
    return this.getState().itemRequests;
  }

  public static createItemRequest(
    category: ItemRequest["category"],
    itemName: string,
    quantity: number,
    unit: string,
    requestedBy: string,
    urgency: ItemRequest["urgency"] = "routine",
    runcardId?: string,
    stationCode?: string,
    notes?: string
  ): ItemRequest {
    const request: ItemRequest = {
      id: `req-${Date.now().toString().slice(-4)}`,
      category,
      itemName,
      quantity,
      unit,
      requestedBy,
      urgency,
      runcardId,
      stationCode,
      notes,
      status: "pending",
      requestedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };

    const state = this.getState();
    this.saveState({
      ...state,
      itemRequests: [request, ...state.itemRequests],
    });

    SyncEngine.enqueueOrPush("item_requests", "insert", request);
    return request;
  }

  public static fulfillItemRequest(requestId: string) {
    const state = this.getState();
    const updated = state.itemRequests.map((r) => {
      if (r.id === requestId) {
        return {
          ...r,
          status: "fulfilled" as const,
          fulfilledAt: new Date().toISOString().replace("T", " ").substring(0, 16),
        };
      }
      return r;
    });

    this.saveState({ ...state, itemRequests: updated });
    SyncEngine.enqueueOrPush("item_requests", "update", { requestId, status: "fulfilled" });
  }

  // ═══════════════════════════════════════════════════════════
  // RUNCARDS
  // ═══════════════════════════════════════════════════════════

  public static getRuncards(): Runcard[] {
    return this.getState().runcards;
  }

  public static getRunCards(): Runcard[] {
    return this.getRuncards();
  }

  public static createRuncard(runcard: Runcard): Runcard {
    const state = this.getState();
    this.saveState({ ...state, runcards: [runcard, ...state.runcards] });
    SyncEngine.enqueueOrPush("runcards", "insert", runcard);
    return runcard;
  }

  public static syncRuncardProgress(
    runcardId: string,
    acceptedDelta: number,
    scrapDelta: number,
    isCompleted: boolean
  ) {
    const state = this.getState();
    const updated = state.runcards.map((r) => {
      if (r.id !== runcardId && r.workOrderNumber !== runcardId) return r;
      const completedQty = Math.min(r.batchQty, (r.completedQty || 0) + acceptedDelta);
      const scrapQty = (r.scrapQty || 0) + scrapDelta;
      const nextStage = isCompleted && r.currentStage === "machining_production" ? "deburring" : r.currentStage;
      return { ...r, completedQty, scrapQty, currentStage: nextStage };
    });
    this.saveState({ ...state, runcards: updated });
  }

  public static advanceRuncardStage(
    runcardId: string,
    currentStage: Runcard["currentStage"],
    metadata?: Record<string, any>
  ) {
    const state = this.getState();
    const updated = state.runcards.map((r) =>
      r.id === runcardId || r.workOrderNumber === runcardId
        ? { ...r, currentStage, ...(metadata || {}) }
        : r
    );
    this.saveState({ ...state, runcards: updated });
    SyncEngine.enqueueOrPush("runcards", "update", { runcardId, currentStage, ...(metadata || {}) });
  }

  public static advanceRunCardStage(
    runcardId: string,
    currentStage: Runcard["currentStage"],
    metadata?: Record<string, any>
  ) {
    return this.advanceRuncardStage(runcardId, currentStage, metadata);
  }

  public static signAuditTrail(sig: any): void {
    const state = this.getState();
    this.saveState({
      ...state,
      auditSignatures: [sig, ...state.auditSignatures],
    });
  }

  // ═══════════════════════════════════════════════════════════
  // QUALITY CONTROL & NCR AUTO-ESCALATION
  // ═══════════════════════════════════════════════════════════

  public static getNcrs(): NCRRecord[] {
    return this.getState().ncrs;
  }

  public static raiseNCR(
    runcardId: string,
    defectCategory: NCRRecord["defectCategory"],
    description: string,
    disposition: NCRRecord["disposition"],
    affectedQty: number,
    inspectorName: string,
    productName: string = "Patient-Specific Implant"
  ): NCRRecord {
    const num = `NCR-2026-${String(this.getState().ncrs.length + 1).padStart(3, "0")}`;
    const ncr: NCRRecord = {
      id: num.toLowerCase(),
      ncrNumber: num,
      runcardId,
      productName,
      stageDetected: "in_process_qc",
      defectCategory,
      description,
      affectedQty,
      disposition,
      inspectorName,
      createdAt: new Date().toISOString().replace("T", " ").substring(0, 10),
    };

    const state = this.getState();
    this.saveState({
      ...state,
      ncrs: [ncr, ...state.ncrs],
    });

    SyncEngine.enqueueOrPush("ncr_records", "insert", {
      id: ncr.id,
      runcard_id: ncr.runcardId,
      defect_code: ncr.defectCategory,
      quantity_scrapped: ncr.affectedQty,
      status: ncr.disposition,
      inspector_id: ncr.inspectorName,
      note: ncr.description,
    });
    return ncr;
  }

  public static resolveNCR(
    ncrId: string,
    correctiveAction: string,
    disposition: NCRRecord["disposition"] = "concession"
  ) {
    const state = this.getState();
    const resolvedTimestamp = new Date().toISOString().replace("T", " ").substring(0, 16);
    const updated = state.ncrs.map((n) => {
      if (n.id === ncrId || n.ncrNumber === ncrId) {
        return {
          ...n,
          disposition,
          correctiveAction,
          resolvedAt: resolvedTimestamp,
        };
      }
      return n;
    });

    this.saveState({ ...state, ncrs: updated });
    SyncEngine.enqueueOrPush("ncr_records", "update", {
      id: ncrId,
      status: "resolved",
      disposition,
      corrective_action: correctiveAction,
      resolved_at: resolvedTimestamp,
    });
  }

  public static setMachineStatus(machineId: string, status: Machine["status"]) {
    const state = this.getState();
    const machines = state.machines.map((m) =>
      m.id === machineId || m.code === machineId ? { ...m, status } : m
    );
    this.saveState({ ...state, machines });
    SyncEngine.enqueueOrPush("machines", "update", { machineId, status });
  }

  public static recordInspection(
    log: InspectionLog,
    autoLaunchNcr: boolean = false
  ): { log: InspectionLog; autoCreatedNcr?: NCRRecord } {
    return handleRecordInspection(
      {
        getState: () => this.getState(),
        saveState: (nextState) => this.saveState(nextState),
        raiseNCR: (runcardId, defectCategory, description, disposition, affectedQty, inspectorName) =>
          this.raiseNCR(runcardId, defectCategory, description, disposition, affectedQty, inspectorName),
      },
      log,
      autoLaunchNcr
    );
  }

  // ═══════════════════════════════════════════════════════════
  // 21 CFR PART 11 AUDIT & ELECTRONIC SIGNATURES
  // ═══════════════════════════════════════════════════════════

  public static recordSignature(
    signerName: string,
    signerRole: string,
    badgeId: string,
    meaning: ElectronicSignatureRecord["meaning"],
    runcardId?: string,
    stepName?: string,
    computedHash?: string
  ): ElectronicSignatureRecord {
    return handleRecordSignature(
      {
        getState: () => this.getState(),
        saveState: (nextState) => this.saveState(nextState),
        raiseNCR: (runcardId, defectCategory, description, disposition, affectedQty, inspectorName) =>
          this.raiseNCR(runcardId, defectCategory, description, disposition, affectedQty, inspectorName),
      },
      signerName,
      signerRole,
      badgeId,
      meaning,
      runcardId,
      stepName,
      computedHash
    );
  }
}
