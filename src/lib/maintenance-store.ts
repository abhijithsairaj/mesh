"use client";

// MESH PREVENTATIVE & CORRECTIVE MAINTENANCE PERSISTENCE STORE
// Local-first persistent engine with cross-tab sync for PM routines and CM breakdowns
// Jayon Surgical Systems MES Enterprise Platform

import { MaintenanceTask } from "@/types/mesh";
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

const TASKS_STORAGE_KEY = "mesh_maintenance_tasks_v1";
const BREAKDOWNS_STORAGE_KEY = "mesh_maintenance_breakdowns_v1";

class MaintenanceStoreClass {
  private tasks: MaintenanceTask[] = [];
  private breakdowns: BreakdownLog[] = [];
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
      if (savedTasks) {
        this.tasks = JSON.parse(savedTasks);
      } else {
        this.tasks = [...initialMaintenanceTasks];
        localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(this.tasks));
      }
    } catch {
      this.tasks = [...initialMaintenanceTasks];
    }

    try {
      const savedBreakdowns = localStorage.getItem(BREAKDOWNS_STORAGE_KEY);
      if (savedBreakdowns) {
        this.breakdowns = JSON.parse(savedBreakdowns);
      } else {
        this.breakdowns = [...initialBreakdowns];
        localStorage.setItem(BREAKDOWNS_STORAGE_KEY, JSON.stringify(this.breakdowns));
      }
    } catch {
      this.breakdowns = [...initialBreakdowns];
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

  public resolveBreakdown(id: string): void {
    this.init();
    this.breakdowns = this.breakdowns.map((b) => (b.id === id ? { ...b, status: "resolved" } : b));
    this.persistBreakdowns();
  }
}

export const MaintenanceStore = new MaintenanceStoreClass();
