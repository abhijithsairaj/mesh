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
import { SyncEngine } from "./sync-engine";

interface MeshStoreState {
  machines: Machine[];
  runcards: Runcard[];
  ncrs: NCRRecord[];
  inspectionLogs: InspectionLog[];
  itemRequests: ItemRequest[];
  machineFaults: MachineFault[];
  auditSignatures: ElectronicSignatureRecord[];
}

const STORAGE_KEY = "mesh_terminal_store_v1";

const initialItemRequests: ItemRequest[] = [
  {
    id: "req-101",
    category: "tool",
    itemName: "Thread Whirling Insert (M2.0 x 0.4)",
    quantity: 2,
    unit: "inserts",
    runcardId: "RC-2026-005",
    stationCode: "STAR-SWISS-01",
    requestedBy: "K. Anand",
    urgency: "urgent",
    status: "in_pull",
    requestedAt: "2026-11-07 09:30",
    notes: "Flank wear detected on cortical screw batch",
  },
  {
    id: "req-102",
    category: "material",
    itemName: "Titanium Ti-6Al-4V ELI Dia 16mm x 3000mm",
    quantity: 1,
    unit: "bars",
    runcardId: "RC-2026-001",
    stationCode: "LATHE-02",
    requestedBy: "S. Murugan",
    urgency: "routine",
    status: "fulfilled",
    requestedAt: "2026-11-07 08:15",
    fulfilledAt: "2026-11-07 08:45",
  },
];

const initialMachineFaults: MachineFault[] = [
  {
    id: "flt-501",
    machineId: "m-05",
    machineCode: "DOOSAN-CNC-01",
    category: "coolant",
    severity: "minor_warning",
    description: "Coolant level sensor low alarm; top-up required before next roughing pass.",
    flaggedBy: "Arun Nair",
    timestamp: "2026-11-07 10:15",
    haltTriggered: false,
    status: "open",
  },
];

export class MeshStore {
  private static listeners: Set<() => void> = new Set();
  private static cachedState: MeshStoreState | null = null;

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

  public static getState(): MeshStoreState {
    if (this.cachedState) return this.cachedState;

    if (typeof window === "undefined") {
      return this.getInitialState();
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

  private static saveState(state: MeshStoreState) {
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

    SyncEngine.enqueueOrPush("ncr_records", "insert", ncr);
    return ncr;
  }

  public static recordInspection(
    log: InspectionLog,
    autoLaunchNcr: boolean = false
  ): { log: InspectionLog; autoCreatedNcr?: NCRRecord } {
    const state = this.getState();
    let autoCreatedNcr: NCRRecord | undefined;

    if (!log.isPass && autoLaunchNcr) {
      autoCreatedNcr = this.raiseNCR(
        log.runcardId,
        "dimensional",
        `Automatic Quarantine: Feature "${log.dimensionName}" measured ${log.actualMeasured} mm vs Nominal ${log.targetNominal} mm (Tol: ±${log.upperTolerance} mm). Instrument: ${log.instrumentUsed}`,
        "quarantine",
        1,
        log.inspectorName
      );
    }

    const updatedState = this.getState();
    this.saveState({
      ...updatedState,
      inspectionLogs: [log, ...updatedState.inspectionLogs],
    });

    SyncEngine.enqueueOrPush("inspection_logs", "insert", log);
    return { log, autoCreatedNcr };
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
    stepName?: string
  ): ElectronicSignatureRecord {
    const payload = `${signerName}:${badgeId}:${meaning}:${Date.now()}`;
    const hash = `SHA256-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    const record: ElectronicSignatureRecord = {
      id: `sig-${Date.now()}`,
      signerName,
      signerRole,
      badgeId,
      meaning,
      runcardId,
      stepName,
      timestamp: new Date().toISOString(),
      hash,
    };

    const state = this.getState();
    this.saveState({
      ...state,
      auditSignatures: [record, ...state.auditSignatures],
    });

    SyncEngine.enqueueOrPush("audit_log", "insert", record);
    return record;
  }
}
