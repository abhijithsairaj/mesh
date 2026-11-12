// MESH HEALTHCARE & CLINICAL CASES (Healthcare Pod)
export type ClinicalStage =
  | "ct_intake"
  | "cad_planning"
  | "surgeon_review"
  | "cam_milling"
  | "sterile_release"
  | "implanted";

export interface ClinicalCase {
  id: string;
  caseNumber: string;
  patientRefId: string; // Anonymized HIPAA/GDPR identifier
  hospitalName: string;
  leadSurgeon: string;
  surgeonEmail: string;
  procedureType: string;
  anatomicalRegion: "Cranial" | "Mandibular" | "Spinal" | "Orthopedic" | "Trauma";
  implantMaterial: "Titanium Ti-6Al-4V ELI" | "PEEK Medical Grade" | "Cobalt Chrome";
  status: ClinicalStage;
  dicomScanDate: string;
  plannedSurgeryDate: string;
  leadBiomedicalEngineer: string;
  linkedRuncardId?: string;
  fdaDhrNumber?: string;
  approvalStatus: "pending_clearance" | "cleared_by_surgeon" | "in_manufacture" | "delivered";
  notes?: string;
}
