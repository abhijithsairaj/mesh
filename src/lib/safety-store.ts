"use client";

import { LOTORecord, SafetyIncident } from "@/types/mesh-terminal";
import { initialLOTORecords, initialSafetyIncidents } from "./terminal-mock-data";
import { SyncEngine } from "./sync-engine";
import { MeshStore } from "./mesh-store";

const LOTO_STORAGE_KEY = "mesh_loto_records_v1";
const INCIDENTS_STORAGE_KEY = "mesh_safety_incidents_v1";

type Listener = () => void;

class SafetyStoreService {
  private lotoRecords: LOTORecord[] = [];
  private incidents: SafetyIncident[] = [];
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
      const savedLoto = localStorage.getItem(LOTO_STORAGE_KEY);
      this.lotoRecords = savedLoto ? JSON.parse(savedLoto) : [...initialLOTORecords];

      const savedIncidents = localStorage.getItem(INCIDENTS_STORAGE_KEY);
      this.incidents = savedIncidents ? JSON.parse(savedIncidents) : [...initialSafetyIncidents];
    } catch {
      this.lotoRecords = [...initialLOTORecords];
      this.incidents = [...initialSafetyIncidents];
    }

    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === LOTO_STORAGE_KEY || e.key === INCIDENTS_STORAGE_KEY) {
          try {
            if (e.key === LOTO_STORAGE_KEY && e.newValue) this.lotoRecords = JSON.parse(e.newValue);
            if (e.key === INCIDENTS_STORAGE_KEY && e.newValue) this.incidents = JSON.parse(e.newValue);
            this.notify();
          } catch {
            // ignore
          }
        }
      });
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(LOTO_STORAGE_KEY, JSON.stringify(this.lotoRecords));
      localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(this.incidents));
    } catch (err) {
      console.error("Failed to persist safety records:", err);
    }
  }

  public getLotoRecords(): LOTORecord[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return [...this.lotoRecords];
  }

  public getIncidents(): SafetyIncident[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return [...this.incidents];
  }

  public isMachineLocked(machineIdOrCode: string): LOTORecord | undefined {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const query = machineIdOrCode.toLowerCase().trim();
    return this.lotoRecords.find(
      (r) =>
        r.status === "active_locked" &&
        (r.machineId?.toLowerCase() === query ||
          r.machineCode.toLowerCase() === query ||
          r.machineName.toLowerCase().includes(query))
    );
  }

  public initiateLoto(params: {
    machineId?: string;
    machineCode: string;
    machineName: string;
    reason: string;
    lockTagNumber: string;
    lockedBy: string;
    expectedClearanceHours: number;
    verificationPin: string;
  }): LOTORecord {
    if (typeof window !== "undefined" && !this.initialized) this.init();

    const newRecord: LOTORecord = {
      id: `loto-${Date.now().toString().slice(-4)}`,
      machineId: params.machineId,
      lockoutNumber: params.lockTagNumber,
      machineCode: params.machineCode,
      machineName: params.machineName,
      energySource: "Electrical 415V",
      reason: params.reason,
      installedBy: params.lockedBy,
      installTimestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      durationMinutes: params.expectedClearanceHours * 60,
      verificationPin: params.verificationPin,
      status: "active_locked",
    };

    this.lotoRecords = [newRecord, ...this.lotoRecords];
    this.persist();

    // Interlock: Update MeshStore machine status
    if (params.machineId) {
      MeshStore.updateMachineStatus(params.machineId, "maintenance");
    }

    SyncEngine.enqueueOrPush("loto_records", "insert", newRecord);
    this.notify();
    return newRecord;
  }

  public releaseLoto(
    id: string,
    enteredPin: string,
    releasedBy = "Authorized Safety Officer"
  ): { success: boolean; error?: string } {
    if (typeof window !== "undefined" && !this.initialized) this.init();

    const target = this.lotoRecords.find((l) => l.id === id);
    if (!target) return { success: false, error: "LOTO Record not found" };

    if (enteredPin.trim() !== target.verificationPin.trim()) {
      return { success: false, error: "Invalid safety clearance verification PIN" };
    }

    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    this.lotoRecords = this.lotoRecords.map((l) =>
      l.id === id
        ? {
            ...l,
            status: "released" as const,
            releasedBy,
            releaseTimestamp: nowStr,
          }
        : l
    );

    this.persist();

    // Release machine back to idle in MeshStore if machineId is set
    if (target.machineId) {
      MeshStore.updateMachineStatus(target.machineId, "idle");
    }

    SyncEngine.enqueueOrPush("loto_records", "update", { id, status: "released" });
    this.notify();
    return { success: true };
  }

  public fileIncident(data: {
    type: SafetyIncident["type"];
    severity: SafetyIncident["severity"];
    location: string;
    description: string;
    reportedBy: string;
  }): SafetyIncident {
    if (typeof window !== "undefined" && !this.initialized) this.init();

    const newInc: SafetyIncident = {
      id: `inc-${Date.now().toString().slice(-4)}`,
      incidentNumber: `INC-2026-${Math.floor(100 + Math.random() * 900)}`,
      type: data.type,
      severity: data.severity,
      location: data.location,
      description: data.description,
      reportedBy: data.reportedBy,
      reportedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "open",
    };

    this.incidents = [newInc, ...this.incidents];
    this.persist();
    SyncEngine.enqueueOrPush("incidents", "insert", newInc);
    this.notify();
    return newInc;
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error("SafetyStore listener error:", err);
      }
    });
  }
}

export const SafetyStore = new SafetyStoreService();
