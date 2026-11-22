// MESH ENTERPRISE LEAVE & TIME-OFF TYPES
// Workforce availability, shift scheduling, and manager approval queues

export type LeaveType = "annual" | "sick" | "casual" | "compensatory";
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveRequest {
  id: string;
  operatorId: string;
  operatorName: string;
  badgeId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  handoverContact?: string;
  status: LeaveStatus;
  requestedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface LeaveBalance {
  operatorId: string;
  operatorName: string;
  annualUsed: number;
  annualTotal: number;
  sickUsed: number;
  sickTotal: number;
  casualUsed: number;
  casualTotal: number;
  compensatoryAvailable: number;
}
