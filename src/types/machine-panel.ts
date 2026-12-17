// MESH GENERIC WHITE-LABEL MACHINE PANEL TYPES
// Standardized contracts for Machine-Scoped Run Cards, Production Logging, Downtime, Quality & OEE

export type MachineLiveStatus = "running" | "idle" | "setup" | "maintenance" | "quality_hold";

export type RunCardStatus = "queued" | "running" | "on_hold" | "completed";

export interface MachineRunCard {
  id: string;
  runCardNo: string;
  machineId: string;
  productName: string;
  partNumber: string;
  cycleTimeMinutes: number;
  runCardQty: number;
  previousShiftCompletedQty: number;
  confirmedQty: number;
  balanceQty: number;
  status: RunCardStatus;
  operatorName?: string;
  holdReason?: string;
  completedAt?: string;
  completedTimeSlot?: string;
  estimatedCompletionTime?: string;
  createdAt: string;
  updatedAt: string;
}

export type DowntimeCategory =
  | "tea_break"
  | "settings_setup"
  | "power_failure"
  | "tool_change"
  | "quality_issue"
  | "material_tools_shortage"
  | "manpower_shortage"
  | "maintenance"
  | "other";

export const DOWNTIME_CATEGORY_LABELS: Record<DowntimeCategory, string> = {
  tea_break: "Tea / Meal Break",
  settings_setup: "Settings & Job Setup",
  power_failure: "Power Failure / Grid Trip",
  tool_change: "Tool Wear & Insert Change",
  quality_issue: "Quality Inspection & Correction",
  material_tools_shortage: "Material / Tooling Shortage",
  manpower_shortage: "Manpower Shortage",
  maintenance: "Preventative / Corrective Maintenance",
  other: "Other Unplanned Stoppage",
};

export interface ProductionIntervalEntry {
  id: string;
  timeSlot: string; // e.g. "07:00 - 08:00"
  productName: string;
  runCardNo: string;
  planQty: number;
  cycleTime: number; // minutes per piece
  targetQty: number; // calculated from duration / cycleTime
  achievedQty: number;
  ncrQty: number; // rejected
  acceptedQty: number; // achievedQty - ncrQty
  shortfall: number; // targetQty - achievedQty
  remarks?: string;
}

export interface DowntimeToolDetails {
  toolCode: string;
  toolName: string;
  quantity: number;
  reason: string;
  status: "pending_store_confirmation" | "confirmed_issued";
  confirmedAt?: string;
  confirmedBy?: string;
  storeRequestId?: string;
}

export interface DowntimeEntry {
  id: string;
  runCardNo: string;
  productName: string;
  category: DowntimeCategory;
  fromTime: string; // HH:mm
  toTime: string; // HH:mm
  durationMinutes: number;
  remarks?: string;
  isAutoSyncedFromQuality?: boolean;
  toolDetails?: DowntimeToolDetails;
}

export interface QualityCorrectionEntry {
  id: string;
  time: string;
  productName: string;
  runCardNo: string;
  qualityIssue: string; // description of defect or dimensional deviation
  reportingTime: string; // HH:mm
  issueClosedTime: string; // HH:mm
  lossTimeMinutes: number;
  qcSign?: string; // e.g. "Q.C. Lead (2026-11-24 10:15)"
  setterSign?: string; // e.g. "Setter Arun (2026-11-24 10:20)"
  remarks?: string;
}

export interface CapaReviewData {
  reasonForQualityIssue: string;
  correctiveAction: string;
  preventiveAction: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface ShiftProductionLog {
  shiftDate: string; // YYYY-MM-DD
  shiftNumber: "Shift 1" | "Shift 2" | "Shift 3";
  operatorName: string;
  operatorBadgeId: string;
  plannedTimeMinutes: number; // default e.g. 480 mins (8h)
  previousShiftCompletedQty: number;
  entries: ProductionIntervalEntry[];
  downtimes: DowntimeEntry[];
  qualityCorrections: QualityCorrectionEntry[];
  capa: CapaReviewData;
}

export interface PartOEEResult {
  productName: string;
  runCardNo: string;
  cycleTime: number;
  plannedTimeMinutes: number;
  downtimeBreakdown: Record<DowntimeCategory, number>;
  totalIdleTime: number;
  availableTime: number;
  requirementOnAvailableTime: number;
  actualProduction: number;
  acceptedQty: number;
  availabilityPercent: number; // AE %
  performancePercent: number; // PE %
  qualityPercent: number; // QE %
  oeePercent: number; // OEE %
}

export interface ShiftOEESummary {
  parts: PartOEEResult[];
  averageAvailability: number;
  averagePerformance: number;
  averageQuality: number;
  averageOEE: number;
  totalPlannedTime: number;
  totalIdleTime: number;
  totalOperatingTime: number;
  totalProduced: number;
  totalAccepted: number;
}
