// MESH CONTROLLED DOCUMENTS & SOP REPOSITORY TYPES
// ISO 13485 Clause 4.2 Document Control & Standard Operating Procedures

export type DocumentCategory =
  | "sop"
  | "work_instruction"
  | "safety_msds"
  | "quality_manual"
  | "regulatory_filing";

export type DocumentStatus = "active_released" | "under_revision" | "obsolete";

export interface ControlledDocument {
  id: string;
  documentNumber: string;
  title: string;
  category: DocumentCategory;
  revision: string;
  effectiveDate: string;
  nextReviewDate: string;
  approvedBy: string;
  department: string;
  summary: string;
  scope: string;
  clausesReferenced: string[];
  status: DocumentStatus;
  downloadFilename: string;
  createdAt: string;
}
