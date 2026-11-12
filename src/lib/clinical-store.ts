"use client";

import { ClinicalCase, ClinicalStage } from "@/types/mesh-clinical";
import { initialClinicalCases } from "./clinical-mock-data";

const STORAGE_KEY = "mesh_clinical_cases_store_v1";

export class ClinicalStore {
  private static cases: ClinicalCase[] = [];
  private static listeners: Set<() => void> = new Set();
  private static isInitialized = false;

  private static init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            this.cases = JSON.parse(e.newValue);
            this.notify();
          } catch {
            // ignore
          }
        }
      });

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.cases = JSON.parse(saved);
          return;
        }
      } catch (e) {
        console.warn("Failed to load clinical cases from localStorage:", e);
      }
    }
    this.cases = [...initialClinicalCases];
  }

  private static persist() {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cases));
      } catch (e) {
        console.warn("Storage quota warning saving clinical cases:", e);
      }
    }
    this.notify();
  }

  private static notify() {
    this.listeners.forEach((fn) => fn());
  }

  public static subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public static getCases(): ClinicalCase[] {
    this.init();
    return this.cases;
  }

  public static addCase(newCase: Omit<ClinicalCase, "id">): ClinicalCase {
    this.init();
    const created: ClinicalCase = {
      ...newCase,
      id: `case-${Date.now()}`,
    };
    this.cases = [created, ...this.cases];
    this.persist();
    return created;
  }

  public static updateStage(caseId: string, status: ClinicalStage): void {
    this.init();
    this.cases = this.cases.map((c) => (c.id === caseId ? { ...c, status } : c));
    this.persist();
  }

  public static updateApproval(
    caseId: string,
    approvalStatus: ClinicalCase["approvalStatus"]
  ): void {
    this.init();
    this.cases = this.cases.map((c) => (c.id === caseId ? { ...c, approvalStatus } : c));
    this.persist();
  }
}
