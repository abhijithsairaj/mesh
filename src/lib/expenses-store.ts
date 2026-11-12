"use client";

import { ExpenseClaim, ExpenseStatus, ExpenseSummaryMetrics } from "@/types/mesh-expenses";
import { initialExpenses } from "./expenses-mock-data";

const STORAGE_KEY = "mesh_expenses_store_v1";

export class ExpensesStore {
  private static claims: ExpenseClaim[] = [];
  private static listeners: Set<() => void> = new Set();
  private static isInitialized = false;

  private static init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            this.claims = JSON.parse(e.newValue);
            this.notify();
          } catch {
            // ignore
          }
        }
      });

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.claims = JSON.parse(saved);
          return;
        }
      } catch (e) {
        console.warn("Failed to read expenses from localStorage:", e);
      }
    }
    this.claims = [...initialExpenses];
  }

  private static persist() {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.claims));
      } catch (e) {
        console.warn("Storage quota warning saving expenses:", e);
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

  public static getClaims(): ExpenseClaim[] {
    this.init();
    return this.claims;
  }

  public static getSummaryMetrics(): ExpenseSummaryMetrics {
    this.init();
    const totalPending = this.claims
      .filter((c) => c.status === "pending")
      .reduce((sum, c) => sum + c.amount, 0);

    const totalApproved = this.claims
      .filter((c) => c.status === "approved")
      .reduce((sum, c) => sum + c.amount, 0);

    const totalReimbursed = this.claims
      .filter((c) => c.status === "reimbursed")
      .reduce((sum, c) => sum + c.amount, 0);

    return {
      totalPending,
      totalApproved,
      totalReimbursed,
      claimsCount: this.claims.length,
    };
  }

  public static addClaim(claim: Omit<ExpenseClaim, "id">): ExpenseClaim {
    this.init();
    const newClaim: ExpenseClaim = {
      ...claim,
      id: `exp-${Date.now()}`,
    };

    this.claims = [newClaim, ...this.claims];
    this.persist();
    return newClaim;
  }

  public static updateClaimStatus(
    claimId: string,
    status: ExpenseStatus,
    approverName: string = "Admin Lead",
    rejectionReason?: string
  ): void {
    this.init();
    this.claims = this.claims.map((c) => {
      if (c.id === claimId) {
        return {
          ...c,
          status,
          approvedBy: status === "approved" || status === "reimbursed" ? approverName : c.approvedBy,
          approvalDate: status === "approved" || status === "reimbursed" ? new Date().toISOString().substring(0, 10) : c.approvalDate,
          rejectionReason: status === "rejected" ? rejectionReason : c.rejectionReason,
        };
      }
      return c;
    });
    this.persist();
  }

  public static deleteClaim(claimId: string): void {
    this.init();
    this.claims = this.claims.filter((c) => c.id !== claimId);
    this.persist();
  }
}
