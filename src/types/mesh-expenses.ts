// MESH EXPENSES & FINANCIAL CLAIMS (Gauzy HRM / Finance)
export type ExpenseCategory =
  | "tooling"
  | "machine_parts"
  | "calibration_lab"
  | "travel_onsite"
  | "clinical_eval"
  | "materials"
  | "utilities";

export type ExpenseStatus = "pending" | "approved" | "rejected" | "reimbursed";

export interface ExpenseClaim {
  id: string;
  claimNumber: string;
  claimantName: string;
  claimantBadgeId: string;
  claimantRole: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  currency: "INR" | "USD" | "EUR";
  expenseDate: string;
  receiptNumber?: string;
  receiptVendor?: string;
  status: ExpenseStatus;
  approvedBy?: string;
  approvalDate?: string;
  rejectionReason?: string;
  linkedProject?: string;
  taxDeductible: boolean;
  notes?: string;
}

export interface ExpenseSummaryMetrics {
  totalPending: number;
  totalApproved: number;
  totalReimbursed: number;
  claimsCount: number;
}
