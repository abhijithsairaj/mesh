"use client";

// MESH STRATEGIC GOALS & OKR PERSISTENCE STORE
// Plant Objectives and quantifiable Key Results
// Jayon Surgical Systems MES Platform

import { GoalObjective } from "@/types/mesh-goals";

export const initialGoals: GoalObjective[] = [
  {
    id: "okr-01",
    title: "Achieve 99.8% First-Article Inspection (FAI) Pass Rate",
    category: "quality_compliance",
    ownerName: "Director Swaminathan",
    ownerBadgeId: "ADM-MFG",
    targetQuarter: "Q4 2026",
    progressPct: 94,
    keyResults: [
      { id: "kr-1", metricName: "FAI Dimensional First-Pass Yield", currentVal: 99.4, targetVal: 99.8, unit: "%" },
      { id: "kr-2", metricName: "CMM Probe Calibration Deviations", currentVal: 0, targetVal: 0, unit: "faults" },
    ],
    status: "on_track",
    updatedAt: "2026-11-20",
  },
  {
    id: "okr-02",
    title: "Deliver 100% of Emergency Patient-Specific Implants within 48h",
    category: "operational_excellence",
    ownerName: "Dr. Vikram Sethi",
    ownerBadgeId: "ADM-GLOBAL",
    targetQuarter: "Q4 2026",
    progressPct: 100,
    keyResults: [
      { id: "kr-3", metricName: "Average PSI Order-to-Cleanroom Dispatch", currentVal: 36, targetVal: 48, unit: "hours" },
      { id: "kr-4", metricName: "Surgeon Digital Approval Latency", currentVal: 3.5, targetVal: 6, unit: "hours" },
    ],
    status: "exceeded",
    updatedAt: "2026-11-21",
  },
  {
    id: "okr-03",
    title: "Zero LOTO Breaches & 100% Energy Isolation Compliance",
    category: "esg_safety",
    ownerName: "M. Faisal (Lead Supervisor)",
    ownerBadgeId: "SUP-001",
    targetQuarter: "Q4 2026",
    progressPct: 100,
    keyResults: [
      { id: "kr-5", metricName: "Authorized LOTO Digital Padlock Checkouts", currentVal: 18, targetVal: 18, unit: "audits" },
      { id: "kr-6", metricName: "Residual Hydraulic Pressure Incidents", currentVal: 0, targetVal: 0, unit: "incidents" },
    ],
    status: "on_track",
    updatedAt: "2026-11-19",
  },
  {
    id: "okr-04",
    title: "Reduce Wire EDM Wire-Cut Waste by 15% via CAM Optimization",
    category: "operational_excellence",
    ownerName: "Arun Nair (Senior Machinist)",
    ownerBadgeId: "EMP-001",
    targetQuarter: "Q4 2026",
    progressPct: 78,
    keyResults: [
      { id: "kr-7", metricName: "Brass Wire Feed Spool Consumption Reduction", currentVal: 11.8, targetVal: 15.0, unit: "%" },
      { id: "kr-8", metricName: "Submerged Cutting Speed Improvement", currentVal: 8.5, targetVal: 10.0, unit: "mm/min" },
    ],
    status: "on_track",
    updatedAt: "2026-11-18",
  },
];

const STORAGE_KEY = "mesh_goals_okrs_v1";

class GoalsStoreClass {
  private goals: GoalObjective[] = [];
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      this.goals = saved ? JSON.parse(saved) : [...initialGoals];
    } catch {
      this.goals = [...initialGoals];
    }

    // Cross-tab synchronization
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          this.goals = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      }
    });
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.goals));
    } catch (e) {
      console.warn("Storage warning saving goals:", e);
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

  public getGoals(): GoalObjective[] {
    this.init();
    return this.goals;
  }

  public updateProgress(goalId: string, newPct: number): void {
    this.init();
    this.goals = this.goals.map((g) => {
      if (g.id === goalId) {
        const clamped = Math.max(0, Math.min(100, newPct));
        const status = clamped >= 100 ? ("exceeded" as const) : clamped >= 70 ? ("on_track" as const) : ("at_risk" as const);
        return {
          ...g,
          progressPct: clamped,
          status,
          updatedAt: new Date().toISOString().substring(0, 10),
        };
      }
      return g;
    });
    this.persist();
  }

  public addGoal(goal: Omit<GoalObjective, "id" | "updatedAt">): GoalObjective {
    this.init();
    const newGoal: GoalObjective = {
      ...goal,
      id: `okr-${Date.now().toString().slice(-4)}`,
      updatedAt: new Date().toISOString().substring(0, 10),
    };

    this.goals = [newGoal, ...this.goals];
    this.persist();
    return newGoal;
  }
}

export const GoalsStore = new GoalsStoreClass();
