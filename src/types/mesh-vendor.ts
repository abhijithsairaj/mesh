// MESH VENDOR & SUPPLY CHAIN CRM TYPES
// ISO 13485 certified suppliers, tooling distributors, and raw material mills

export type SupplierCategory =
  | "raw_materials"
  | "cnc_tooling"
  | "cleanroom_supplies"
  | "metrology_calibration"
  | "logistics_freight";

export type QualificationStatus =
  | "qualified_iso13485"
  | "approved_pending_audit"
  | "conditional_hold";

export interface SupplierRecord {
  id: string;
  vendorCode: string;
  name: string;
  category: SupplierCategory;
  qualificationStatus: QualificationStatus;
  contactPerson: string;
  email: string;
  phone: string;
  gstTaxId: string;
  paymentTerms: "Net 30" | "Net 45" | "Net 60" | "Advance";
  leadTimeDays: number;
  activeOrdersCount: number;
  suppliedMaterials: string[];
  rating: number; // 1.0 to 5.0
  notes?: string;
  createdAt: string;
}
