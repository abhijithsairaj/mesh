"use client";

// MESH CONTROLLED DOCUMENTS & SOP PERSISTENCE STORE
// ISO 13485:2016 Clause 4.2 Document Control & Standard Operating Procedures
// Jayon Surgical Systems MES Platform

import { ControlledDocument } from "@/types/mesh-document";

export const initialDocuments: ControlledDocument[] = [
  {
    id: "doc-01",
    documentNumber: "SOP-PRD-014",
    title: "Precision 5-Axis CNC Machining of Medical Grade Ti6Al4V ELI Implants",
    category: "sop",
    revision: "Rev C",
    effectiveDate: "2026-06-15",
    nextReviewDate: "2027-06-15",
    approvedBy: "Director Swaminathan (Plant Director)",
    department: "Precision Machining Division",
    summary: "Operating parameters, flood coolant refractometer monitoring (8-10% Brix), and tool offset validation for cranial mesh and mandibular plates.",
    scope: "All 5-Axis VMC and Swiss-turn machine stations in Unit 1 Cleanroom & Machine Fleet.",
    clausesReferenced: ["ISO 13485:2016 Cl. 7.5.1", "FDA 21 CFR 820.70"],
    status: "active_released",
    downloadFilename: "SOP-PRD-014_RevC_CNC_Machining.pdf",
    createdAt: "2026-06-15",
  },
  {
    id: "doc-02",
    documentNumber: "WI-EDM-003",
    title: "Wire EDM Deionization Water Resistivity & Brass Wire Tension Setup",
    category: "work_instruction",
    revision: "Rev B",
    effectiveDate: "2026-08-01",
    nextReviewDate: "2027-08-01",
    approvedBy: "M. Faisal (Lead Supervisor)",
    department: "EDM Toolroom",
    summary: "Step-by-step procedure for monitoring mixed bed deionizing resin (>10 MOhm-cm), zinc-coated brass wire alignment, and spark gap calibration.",
    scope: "Wire EDM Station WEDM-01 and Sinker Station SEDM-01.",
    clausesReferenced: ["ISO 13485:2016 Cl. 6.3", "ISO 13485:2016 Cl. 7.5.6"],
    status: "active_released",
    downloadFilename: "WI-EDM-003_RevB_Wire_EDM_Resin.pdf",
    createdAt: "2026-08-01",
  },
  {
    id: "doc-03",
    documentNumber: "SOP-CLN-008",
    title: "ISO Class 7 Cleanroom Ultrasonic Multistage Washing & Bioburden Validation",
    category: "sop",
    revision: "Rev D",
    effectiveDate: "2026-07-10",
    nextReviewDate: "2027-07-10",
    approvedBy: "Dr. Vikram Sethi (Executive Chairman)",
    department: "Cleanroom Operations",
    summary: "Validation protocol for 3-stage ultrasonic sonication (40 kHz, 60°C), RO demineralized water rinse, and TOC residue testing (<10 ppm).",
    scope: "Cleanroom Unit 1 ambient washing tanks and ultrasonic degreaser.",
    clausesReferenced: ["ISO 13485:2016 Cl. 6.4", "ISO 14644-1:2015"],
    status: "active_released",
    downloadFilename: "SOP-CLN-008_RevD_Cleanroom_Ultrasonic.pdf",
    createdAt: "2026-07-10",
  },
  {
    id: "doc-04",
    documentNumber: "SOP-SAF-002",
    title: "Lockout / Tagout (LOTO) Zero Mechanical & Electrical Energy Isolation",
    category: "safety_msds",
    revision: "Rev B",
    effectiveDate: "2026-05-20",
    nextReviewDate: "2027-05-20",
    approvedBy: "Director Swaminathan (Plant Director)",
    department: "Environmental Health & Safety (EHS)",
    summary: "Physical padlock key isolation, 415V electrical breaker lockout, and hydraulic accumulator residual pressure bleed-off before machine servicing.",
    scope: "All plant machinery, compressors, chillers, and CNC transformers.",
    clausesReferenced: ["OSHA 1910.147", "ISO 45001:2018"],
    status: "active_released",
    downloadFilename: "SOP-SAF-002_RevB_LOTO_Energy_Isolation.pdf",
    createdAt: "2026-05-20",
  },
  {
    id: "doc-05",
    documentNumber: "SOP-QC-005",
    title: "First Article Inspection (FAI) & CMM Optical Gauge Tolerance Verification",
    category: "quality_manual",
    revision: "Rev C",
    effectiveDate: "2026-09-01",
    nextReviewDate: "2027-09-01",
    approvedBy: "Head of Quality Assurance",
    department: "Quality Assurance & Metrology",
    summary: "Standard 100% feature verification on part #1 of every batch. Form and position tolerances (GD&T) verified against ASME Y14.5.",
    scope: "QC Lab Mitutoyo CMM, Keyence Optical Comparator, and MarSurf Profilometers.",
    clausesReferenced: ["ISO 13485:2016 Cl. 8.2.6", "AS9102 Rev B"],
    status: "active_released",
    downloadFilename: "SOP-QC-005_RevC_FAI_Inspection.pdf",
    createdAt: "2026-09-01",
  },
  {
    id: "doc-06",
    documentNumber: "QM-ISO-001",
    title: "Jayon Surgical Corporate Quality Manual & Device History Record (DHR) Architecture",
    category: "quality_manual",
    revision: "Rev E",
    effectiveDate: "2026-01-15",
    nextReviewDate: "2027-01-15",
    approvedBy: "Dr. Vikram Sethi & Director Swaminathan",
    department: "Executive Quality Board",
    summary: "Overarching quality governance manual establishing full batch traceability, CAPA handling, NCR escalation, and electronic DHR release.",
    scope: "All operations across Manufacturing, Engineering, Cleanroom, and Distribution.",
    clausesReferenced: ["ISO 13485:2016 All Clauses", "EU MDR 2017/745 Annex IX"],
    status: "active_released",
    downloadFilename: "QM-ISO-001_RevE_Corporate_Quality_Manual.pdf",
    createdAt: "2026-01-15",
  },
];

const STORAGE_KEY = "mesh_documents_store_v1";

class DocumentStoreClass {
  private documents: ControlledDocument[] = [];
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
      this.documents = saved ? JSON.parse(saved) : [...initialDocuments];
    } catch {
      this.documents = [...initialDocuments];
    }

    // Cross-tab synchronization
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          this.documents = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      }
    });
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.documents));
    } catch (e) {
      console.warn("Storage warning saving documents:", e);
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

  public getDocuments(): ControlledDocument[] {
    this.init();
    return this.documents;
  }

  public addDocument(doc: Omit<ControlledDocument, "id" | "createdAt">): ControlledDocument {
    this.init();
    const newDoc: ControlledDocument = {
      ...doc,
      id: `doc-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString().substring(0, 10),
    };

    this.documents = [newDoc, ...this.documents];
    this.persist();
    return newDoc;
  }

  public updateDocument(id: string, partial: Partial<ControlledDocument>): void {
    this.init();
    this.documents = this.documents.map((d) => (d.id === id ? { ...d, ...partial } : d));
    this.persist();
  }
}

export const DocumentStore = new DocumentStoreClass();
