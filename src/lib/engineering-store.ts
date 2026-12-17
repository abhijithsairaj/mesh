"use client";

import { MeshStore } from "./mesh-store";
import { SyncEngine } from "./sync-engine";
import { CompetencyStore } from "./competency-store";
import { initialECNRecords } from "./terminal-mock-data";
import { ECNRecord } from "@/types/mesh-terminal";

export interface CamProgram {
  id: string;
  code: string;
  name: string;
  machineType: string;
  targetMachine: string;
  runcardId: string;
  version: string;
  cycleTimeMin: number;
  zeroDatum: string;
  gCodeFileName: string;
  status: "released" | "in_review" | "obsolete";
  programmer: string;
  updatedAt: string;
}

export interface DesignReviewRecord {
  id: string;
  runcardId: string;
  productName: string;
  patientRef: string;
  surgeonName: string;
  cadFile: string;
  leadDesignerApproved: boolean;
  consultantApproved: boolean;
  frozen: boolean;
  frozenAt?: string;
  frozenBy?: string;
}

const DEFAULT_CAM_PROGRAMS: CamProgram[] = [
  {
    id: "cam-01",
    code: "CAM-VMC5-CM-884",
    name: "5-Axis Contouring & Mesh Pocketing",
    machineType: "5-Axis VMC",
    targetMachine: "M-07 (Hermle C42)",
    runcardId: "RC-2026-001",
    version: "Rev 2.1",
    cycleTimeMin: 42.5,
    zeroDatum: "G54: Top-Left Billet Corner (Z0 = Top Stock)",
    gCodeFileName: "cranial_mesh_vmc5_v2.nc",
    status: "released",
    programmer: "K. Anand (CAD/CAM Lead)",
    updatedAt: "2026-10-14 11:20",
  },
  {
    id: "cam-02",
    code: "CAM-SWISS-SCR-102",
    name: "Cortical Fixation Screw Turning & Threading",
    machineType: "Swiss Lathe",
    targetMachine: "M-05 (Star SR-20J)",
    runcardId: "RC-2026-002",
    version: "Rev 1.0",
    cycleTimeMin: 3.2,
    zeroDatum: "G50 W-120.0 (Guide Bush Zero)",
    gCodeFileName: "fixation_screw_ti_star.nc",
    status: "released",
    programmer: "Arun Nair",
    updatedAt: "2026-10-12 09:15",
  },
  {
    id: "cam-03",
    code: "CAM-WEDM-CONV-049",
    name: "Mesh Contour Wire Cut Out Profile",
    machineType: "Wire EDM",
    targetMachine: "M-08 (Makino U3)",
    runcardId: "RC-2026-003",
    version: "Rev 1.3",
    cycleTimeMin: 18.0,
    zeroDatum: "G54 Center Bore of Fixation Frame",
    gCodeFileName: "mandibular_contour_wedm.iso",
    status: "in_review",
    programmer: "M. Faisal",
    updatedAt: "2026-10-15 14:00",
  },
];

const DEFAULT_DESIGN_REVIEWS: DesignReviewRecord[] = [
  {
    id: "dr-01",
    runcardId: "RC-2026-001",
    productName: "Patient-Specific 3D Cranial Titanium Mesh",
    patientRef: "CASE-AIIMS-771 (Dr. Sarah Chen)",
    surgeonName: "Dr. Sarah Chen, AIIMS Neuro",
    cadFile: "cranial_defect_reconstruction_v3.stl",
    leadDesignerApproved: true,
    consultantApproved: true,
    frozen: true,
    frozenAt: "2026-10-13 16:30",
    frozenBy: "Arun Nair",
  },
  {
    id: "dr-02",
    runcardId: "RC-2026-003",
    productName: "Mandibular Angle Reconstruction Plate",
    patientRef: "CASE-CMC-902 (Dr. Rajesh Rao)",
    surgeonName: "Dr. Rajesh Rao, CMC Vellore",
    cadFile: "mandibular_fixation_plate_v1.step",
    leadDesignerApproved: true,
    consultantApproved: false,
    frozen: false,
  },
];

const STORAGE_KEY = "mesh_engineering_store_v1";

type Listener = () => void;

class EngineeringStoreService {
  private camPrograms: CamProgram[] = [];
  private designReviews: DesignReviewRecord[] = [];
  private ecns: ECNRecord[] = [];
  private listeners: Set<Listener> = new Set();
  private initialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.camPrograms = parsed.camPrograms || [...DEFAULT_CAM_PROGRAMS];
        this.designReviews = parsed.designReviews || [...DEFAULT_DESIGN_REVIEWS];
        this.ecns = parsed.ecns || [...initialECNRecords];
      } else {
        this.camPrograms = [...DEFAULT_CAM_PROGRAMS];
        this.designReviews = [...DEFAULT_DESIGN_REVIEWS];
        this.ecns = [...initialECNRecords];
      }
    } catch {
      this.camPrograms = [...DEFAULT_CAM_PROGRAMS];
      this.designReviews = [...DEFAULT_DESIGN_REVIEWS];
      this.ecns = [...initialECNRecords];
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          camPrograms: this.camPrograms,
          designReviews: this.designReviews,
          ecns: this.ecns,
        })
      );
    } catch (err) {
      console.error("Failed to persist engineering store:", err);
    }
  }

  public getCamPrograms(): CamProgram[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return [...this.camPrograms];
  }

  public addCamProgram(prog: Omit<CamProgram, "id" | "updatedAt">): CamProgram {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const newProg: CamProgram = {
      ...prog,
      id: `cam-${Date.now().toString().slice(-4)}`,
      updatedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
    };
    this.camPrograms = [newProg, ...this.camPrograms];
    this.persist();
    SyncEngine.enqueueOrPush("cam_programs", "insert", newProg);
    this.notify();
    return newProg;
  }

  public getDesignReviews(): DesignReviewRecord[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return [...this.designReviews];
  }

  public getDesignReviewByRuncard(runcardId: string): DesignReviewRecord | undefined {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.designReviews.find((dr) => dr.runcardId === runcardId);
  }

  public freezeDesign(runcardId: string, frozenBy = "Lead Bio-Design Engineer"): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);

    const existingIdx = this.designReviews.findIndex((dr) => dr.runcardId === runcardId);
    if (existingIdx >= 0) {
      this.designReviews[existingIdx] = {
        ...this.designReviews[existingIdx],
        leadDesignerApproved: true,
        consultantApproved: true,
        frozen: true,
        frozenAt: nowStr,
        frozenBy,
      };
    } else {
      this.designReviews.push({
        id: `dr-${Date.now().toString().slice(-4)}`,
        runcardId,
        productName: "Custom Implant Component",
        patientRef: "CLINICAL CASE PSI",
        surgeonName: "Surgeon Consultant",
        cadFile: "implant_model_frozen.stl",
        leadDesignerApproved: true,
        consultantApproved: true,
        frozen: true,
        frozenAt: nowStr,
        frozenBy,
      });
    }

    this.persist();

    // Advance runcard in MeshStore if currently at design_review
    const runcards = MeshStore.getRuncards();
    const target = runcards.find((r: any) => r.id === runcardId);
    if (target && target.currentStage === "design_review") {
      MeshStore.advanceRuncardStage(runcardId, "cam_programming");
    }

    SyncEngine.enqueueOrPush("design_reviews", "update", { runcardId, frozen: true });
    this.notify();
  }

  public getECNs(): ECNRecord[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return [...this.ecns];
  }

  public addECN(data: Omit<ECNRecord, "id">): ECNRecord {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const newECN: ECNRecord = {
      ...data,
      id: `ecn-${Date.now().toString().slice(-4)}`,
    };
    this.ecns = [newECN, ...this.ecns];
    this.persist();
    SyncEngine.enqueueOrPush("ecn_records", "insert", newECN);
    this.notify();
    return newECN;
  }

  public advanceECN(id: string): ECNRecord | undefined {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nextStatus: Record<string, "review" | "approved" | "effective"> = {
      draft: "review",
      review: "approved",
      approved: "effective",
    };

    let updated: ECNRecord | undefined;
    this.ecns = this.ecns.map((e) => {
      if (e.id === id) {
        const next = nextStatus[e.status] || "effective";
        updated = {
          ...e,
          status: next,
          effectiveDate: next === "effective" ? new Date().toISOString().slice(0, 10) : e.effectiveDate,
        };
        return updated;
      }
      return e;
    });

    if (updated) {
      if (updated.status === "effective") {
        CompetencyStore.triggerMandatoryTraining(
          updated.ecnNumber,
          `ECN Effective: ${updated.title}`
        );
      }
      this.persist();
      SyncEngine.enqueueOrPush("ecn_records", "update", updated);
      this.notify();
    }
    return updated;
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error("EngineeringStore listener error:", err);
      }
    });
  }
}

export const EngineeringStore = new EngineeringStoreService();
