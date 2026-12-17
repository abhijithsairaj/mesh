"use client";

// MESH PREVENTATIVE & CORRECTIVE MAINTENANCE PERSISTENCE STORE
// Local-first persistent engine with cross-tab sync for PM routines, CM breakdowns and Spares
// Jayon Surgical Systems MES Enterprise Platform

import { MaintenanceTask, SparePart } from "@/types/mesh";
import { BreakdownLog } from "@/components/maintenance/maintenance-tables";
import { initialMaintenanceTasks } from "@/lib/mock-data";

export const initialBreakdowns: BreakdownLog[] = [
  {
    id: "cm-01",
    machineCode: "SWISS-01",
    incidentType: "High Spindle Vibration (Axis S1)",
    severity: "critical",
    reportedBy: "Rajesh Varma (Lead Machinist)",
    symptomDescription: "Vibration sensor detected 4.2 mm/s RMS at 8000 RPM during roughing cycle. Spindle feed stopped.",
    isLineHalted: true,
    loggedAt: "2026-11-12 11:45",
    status: "investigating",
  },
  {
    id: "cm-02",
    machineCode: "EDM-01",
    incidentType: "De-ionizing Resistivity Low (Below 5 MOhm-cm)",
    severity: "major",
    reportedBy: "Sunil Rao (EDM Operator)",
    symptomDescription: "Mixed bed resin capacity saturated. Wire cut surface finish cloudy.",
    isLineHalted: false,
    loggedAt: "2026-11-11 16:20",
    status: "open",
  },
];

export const initialSpares: SparePart[] = [
  {
    id: "sp-01",
    partCode: "SP-BRG-7008",
    name: "Ceramic Hybrid Spindle Bearing Set (7008-C)",
    machineApplicable: "DMG Mori 5-Axis (VMC-5AX-01)",
    stockQty: 3,
    minReorderQty: 2,
    unitCostINR: 42000,
    storageBin: "Spares Cabinet A-04",
  },
  {
    id: "sp-02",
    partCode: "SP-RES-MB20",
    name: "Mixed-Bed De-ionizing Resin Vessel (20 Litres)",
    machineApplicable: "Sodick Wire EDM (EDM-01)",
    stockQty: 5,
    minReorderQty: 3,
    unitCostINR: 14500,
    storageBin: "Chemical Stores Bay D",
  },
  {
    id: "sp-03",
    partCode: "SP-COL-ER16",
    name: "High Precision ER-16 Collet Set (0.003mm Runout)",
    machineApplicable: "Citizen Cincom Swiss CNC (SWISS-01)",
    stockQty: 12,
    minReorderQty: 6,
    unitCostINR: 8500,
    storageBin: "Toolroom Locker T-02",
  },
  {
    id: "sp-04",
    partCode: "SP-HEPA-H14",
    name: "HEPA H14 Cleanroom Replacement Filter (610x610mm)",
    machineApplicable: "Cleanroom Air Handling Unit (AHU-01)",
    stockQty: 4,
    minReorderQty: 2,
    unitCostINR: 18000,
    storageBin: "HVAC Plant Room",
  },
];

const TASKS_STORAGE_KEY = "mesh_maintenance_tasks_v1";
const BREAKDOWNS_STORAGE_KEY = "mesh_maintenance_breakdowns_v1";
const SPARES_STORAGE_KEY = "mesh_maintenance_spares_v1";

class MaintenanceStoreClass {
  private tasks: MaintenanceTask[] = [];
  private breakdowns: BreakdownLog[] = [];
  private spares: SparePart[] = [];
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    try {
      const savedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
      this.tasks = savedTasks ? JSON.parse(savedTasks) : [...initialMaintenanceTasks];
    } catch {
      this.tasks = [...initialMaintenanceTasks];
    }

    try {
      const savedBreakdowns = localStorage.getItem(BREAKDOWNS_STORAGE_KEY);
      this.breakdowns = savedBreakdowns ? JSON.parse(savedBreakdowns) : [...initialBreakdowns];
    } catch {
      this.breakdowns = [...initialBreakdowns];
    }

    try {
      const savedSpares = localStorage.getItem(SPARES_STORAGE_KEY);
      this.spares = savedSpares ? JSON.parse(savedSpares) : [...initialSpares];
    } catch {
      this.spares = [...initialSpares];
    }

    // Cross-tab synchronization
    window.addEventListener("storage", (e) => {
      if (e.key === TASKS_STORAGE_KEY && e.newValue) {
        try {
          this.tasks = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      } else if (e.key === BREAKDOWNS_STORAGE_KEY && e.newValue) {
        try {
          this.breakdowns = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      } else if (e.key === SPARES_STORAGE_KEY && e.newValue) {
        try {
          this.spares = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      }
    });
  }

  private persistTasks() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(this.tasks));
    } catch (e) {
      console.warn("Storage warning saving maintenance tasks:", e);
    }
    this.notify();
  }

  private persistBreakdowns() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(BREAKDOWNS_STORAGE_KEY, JSON.stringify(this.breakdowns));
    } catch (e) {
      console.warn("Storage warning saving breakdowns:", e);
    }
    this.notify();
  }

  private persistSpares() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(SPARES_STORAGE_KEY, JSON.stringify(this.spares));
    } catch (e) {
      console.warn("Storage warning saving spares:", e);
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getTasks(): MaintenanceTask[] {
    this.init();
    return this.tasks;
  }

  public getBreakdowns(): BreakdownLog[] {
    this.init();
    return this.breakdowns;
  }

  public getSpares(): SparePart[] {
    this.init();
    return this.spares;
  }

  public addPMTask(task: MaintenanceTask): void {
    this.init();
    this.tasks = [task, ...this.tasks];
    this.persistTasks();
  }

  public completeSignOff(taskId: string, pin: string, reading: string, notes: string): void {
    this.init();
    this.tasks = this.tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: "completed",
            lastServicedDate: new Date().toISOString().substring(0, 10),
            nextDueDate: new Date(Date.now() + t.frequencyDays * 86400000).toISOString().substring(0, 10),
            notes: `${t.notes || ""} | Sign-Off (PIN:${pin.replace(/./g, "*")}): ${reading} - ${notes}`,
          }
        : t
    );
    this.persistTasks();
  }

  public addBreakdown(breakdown: BreakdownLog): void {
    this.init();
    this.breakdowns = [breakdown, ...this.breakdowns];
    this.persistBreakdowns();
  }

  public resolveBreakdown(id: string, sparesUsed?: string[]): void {
    this.init();
    this.breakdowns = this.breakdowns.map((b) => (b.id === id ? { ...b, status: "resolved" } : b));
    if (sparesUsed && sparesUsed.length > 0) {
      sparesUsed.forEach((partCode) => {
        this.decrementSparePart(partCode, 1);
      });
    }
    this.persistBreakdowns();
  }

  public addSparePart(part: Omit<SparePart, "id">): SparePart {
    this.init();
    const newPart: SparePart = {
      ...part,
      id: `sp-${Date.now().toString().slice(-4)}`,
    };
    this.spares = [newPart, ...this.spares];
    this.persistSpares();
    return newPart;
  }

  public decrementSparePart(partCode: string, qty: number = 1): void {
    this.init();
    this.spares = this.spares.map((s) => {
      if (s.partCode === partCode || s.id === partCode) {
        return {
          ...s,
          stockQty: Math.max(0, s.stockQty - qty),
        };
      }
      return s;
    });
    this.persistSpares();
  }
}

export const MaintenanceStore = new MaintenanceStoreClass();
