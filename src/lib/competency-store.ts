"use client";

import { EmployeeCompetency, Qualification } from "@/types/mesh";
import { initialEmployeeCompetencies } from "./mock-data";
import { SyncEngine } from "./sync-engine";

const STORAGE_KEY = "mesh_competency_store_v1";

type Listener = () => void;

class CompetencyStoreService {
  private employees: EmployeeCompetency[] = [];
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
        this.employees = JSON.parse(saved);
      } else {
        this.employees = [...initialEmployeeCompetencies];
      }
    } catch {
      this.employees = [...initialEmployeeCompetencies];
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.employees));
    } catch (err) {
      console.error("Failed to persist competency store:", err);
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

  public getEmployees(): EmployeeCompetency[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.employees;
  }

  public addQualification(employeeId: string, qual: Qualification): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.employees = this.employees.map((emp) => {
      if (emp.id === employeeId) {
        return {
          ...emp,
          qualifications: [...emp.qualifications, qual],
        };
      }
      return emp;
    });
    this.persist();
    SyncEngine.enqueueOrPush("competency_records", "insert", { employeeId, qualification: qual });
    this.notify();
  }

  public triggerMandatoryTraining(documentRef: string, title: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const now = new Date().toISOString().slice(0, 10);
    this.employees = this.employees.map((emp) => {
      const existing = emp.pendingTrainings || [];
      if (existing.some((t) => t.documentRef === documentRef)) return emp;
      return {
        ...emp,
        pendingTrainings: [
          {
            id: `trn-${Date.now().toString().slice(-4)}-${emp.id}`,
            documentRef,
            title,
            triggeredAt: now,
            acknowledged: false,
          },
          ...existing,
        ],
      };
    });
    this.persist();
    SyncEngine.enqueueOrPush("competency_records", "update", { documentRef, title, triggeredAt: now });
    this.notify();
  }

  public acknowledgeTraining(employeeId: string, trainingId: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const now = new Date().toISOString().slice(0, 10);
    this.employees = this.employees.map((emp) => {
      if (emp.id !== employeeId) return emp;
      return {
        ...emp,
        pendingTrainings: (emp.pendingTrainings || []).map((t) =>
          t.id === trainingId ? { ...t, acknowledged: true, acknowledgedAt: now } : t
        ),
      };
    });
    this.persist();
    SyncEngine.enqueueOrPush("competency_records", "update", { employeeId, trainingId, acknowledged: true });
    this.notify();
  }

  public exportAuditRegisterCsv(): string {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const rows = [
      ["Employee ID", "Employee Name", "Role", "Department", "Skill / Competency", "Certified Date", "Expiry Date", "Status"],
    ];

    this.employees.forEach((emp) => {
      emp.qualifications.forEach((q) => {
        rows.push([
          emp.id,
          emp.name,
          emp.role,
          emp.department,
          q.skill,
          q.certifiedDate,
          q.expiryDate,
          q.status,
        ]);
      });
    });

    return rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
  }
}

export const CompetencyStore = new CompetencyStoreService();
