"use client";

// MESH ENTERPRISE LEAVE & TIME-OFF PERSISTENCE STORE
// Gauzy HRM-inspired leave requests, balance tracking, and 1-click approvals
// Jayon Surgical Systems MES Platform

import { LeaveRequest, LeaveBalance, LeaveType } from "@/types/mesh-leave";

export const initialLeaveRequests: LeaveRequest[] = [
  {
    id: "lr-01",
    operatorId: "op-1",
    operatorName: "Arun Nair",
    badgeId: "EMP-001",
    leaveType: "annual",
    startDate: "2026-11-25",
    endDate: "2026-11-27",
    daysCount: 3,
    reason: "Family wedding in Coimbatore. Machine coverage assigned to K. Anand.",
    handoverContact: "K. Anand (SWISS-01)",
    status: "approved",
    requestedAt: "2026-11-18 09:30",
    reviewedBy: "Director Swaminathan",
    reviewedAt: "2026-11-18 11:15",
  },
  {
    id: "lr-02",
    operatorId: "op-2",
    operatorName: "K. Anand",
    badgeId: "OP-001",
    leaveType: "sick",
    startDate: "2026-11-23",
    endDate: "2026-11-23",
    daysCount: 1,
    reason: "Viral fever; doctor visit scheduled at Jayon Medical Center.",
    handoverContact: "M. Faisal",
    status: "pending",
    requestedAt: "2026-11-22 08:15",
  },
  {
    id: "lr-03",
    operatorId: "op-3",
    operatorName: "M. Faisal",
    badgeId: "SUP-001",
    leaveType: "casual",
    startDate: "2026-12-01",
    endDate: "2026-12-02",
    daysCount: 2,
    reason: "Personal banking and house registration appointments.",
    handoverContact: "Director Swaminathan",
    status: "pending",
    requestedAt: "2026-11-21 14:00",
  },
];

export const initialLeaveBalances: Record<string, LeaveBalance> = {
  "op-1": {
    operatorId: "op-1",
    operatorName: "Arun Nair",
    annualUsed: 3,
    annualTotal: 14,
    sickUsed: 2,
    sickTotal: 7,
    casualUsed: 1,
    casualTotal: 5,
    compensatoryAvailable: 2,
  },
  "op-2": {
    operatorId: "op-2",
    operatorName: "K. Anand",
    annualUsed: 5,
    annualTotal: 14,
    sickUsed: 1,
    sickTotal: 7,
    casualUsed: 2,
    casualTotal: 5,
    compensatoryAvailable: 1,
  },
  "op-3": {
    operatorId: "op-3",
    operatorName: "M. Faisal",
    annualUsed: 4,
    annualTotal: 14,
    sickUsed: 0,
    sickTotal: 7,
    casualUsed: 2,
    casualTotal: 5,
    compensatoryAvailable: 3,
  },
  "op-admin-mfg": {
    operatorId: "op-admin-mfg",
    operatorName: "Director Swaminathan",
    annualUsed: 2,
    annualTotal: 21,
    sickUsed: 0,
    sickTotal: 10,
    casualUsed: 0,
    casualTotal: 7,
    compensatoryAvailable: 5,
  },
};

const REQUESTS_KEY = "mesh_leave_records_v1";
const BALANCES_KEY = "mesh_leave_balances_v1";

class LeaveStoreClass {
  private requests: LeaveRequest[] = [];
  private balances: Record<string, LeaveBalance> = {};
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    try {
      const savedRequests = localStorage.getItem(REQUESTS_KEY);
      this.requests = savedRequests ? JSON.parse(savedRequests) : [...initialLeaveRequests];
    } catch {
      this.requests = [...initialLeaveRequests];
    }

    try {
      const savedBalances = localStorage.getItem(BALANCES_KEY);
      this.balances = savedBalances ? JSON.parse(savedBalances) : { ...initialLeaveBalances };
    } catch {
      this.balances = { ...initialLeaveBalances };
    }

    // Cross-tab synchronization
    window.addEventListener("storage", (e) => {
      if (e.key === REQUESTS_KEY && e.newValue) {
        try {
          this.requests = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      } else if (e.key === BALANCES_KEY && e.newValue) {
        try {
          this.balances = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      }
    });
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(REQUESTS_KEY, JSON.stringify(this.requests));
      localStorage.setItem(BALANCES_KEY, JSON.stringify(this.balances));
    } catch (e) {
      console.warn("Storage warning saving leave store:", e);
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

  public getRequests(): LeaveRequest[] {
    this.init();
    return this.requests;
  }

  public getBalance(operatorId: string): LeaveBalance {
    this.init();
    if (this.balances[operatorId]) {
      return this.balances[operatorId];
    }
    return {
      operatorId,
      operatorName: "Operator",
      annualUsed: 0,
      annualTotal: 14,
      sickUsed: 0,
      sickTotal: 7,
      casualUsed: 0,
      casualTotal: 5,
      compensatoryAvailable: 1,
    };
  }

  public submitRequest(req: {
    operatorId: string;
    operatorName: string;
    badgeId: string;
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    daysCount: number;
    reason: string;
    handoverContact?: string;
  }): LeaveRequest {
    this.init();
    const newRequest: LeaveRequest = {
      id: `lr-${Date.now().toString().slice(-4)}`,
      ...req,
      status: "pending",
      requestedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };

    this.requests = [newRequest, ...this.requests];
    this.persist();
    return newRequest;
  }

  public approveRequest(requestId: string, reviewerName: string): void {
    this.init();
    this.requests = this.requests.map((r) => {
      if (r.id === requestId) {
        // Deduct from balance
        const bal = this.getBalance(r.operatorId);
        if (r.leaveType === "annual") bal.annualUsed += r.daysCount;
        else if (r.leaveType === "sick") bal.sickUsed += r.daysCount;
        else if (r.leaveType === "casual") bal.casualUsed += r.daysCount;
        else if (r.leaveType === "compensatory") {
          bal.compensatoryAvailable = Math.max(0, bal.compensatoryAvailable - r.daysCount);
        }
        this.balances[r.operatorId] = { ...bal };

        return {
          ...r,
          status: "approved" as const,
          reviewedBy: reviewerName,
          reviewedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
        };
      }
      return r;
    });
    this.persist();
  }

  public rejectRequest(requestId: string, reviewerName: string, reason: string): void {
    this.init();
    this.requests = this.requests.map((r) =>
      r.id === requestId
        ? {
            ...r,
            status: "rejected" as const,
            reviewedBy: reviewerName,
            reviewedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
            reviewNote: reason,
          }
        : r
    );
    this.persist();
  }
}

export const LeaveStore = new LeaveStoreClass();
