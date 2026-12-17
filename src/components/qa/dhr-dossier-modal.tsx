"use client";

import { Award, Printer, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CompanyProfile } from "@/lib/company-profile-store";
import { ElectronicSignatureRecord } from "@/types/mesh-terminal";
import { RunCard } from "@/types/mesh";

interface DhrDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyProfile: CompanyProfile;
  runcard: RunCard;
  releaseSignature: ElectronicSignatureRecord | null;
}

export function DhrDossierModal({
  isOpen,
  onClose,
  companyProfile,
  runcard,
  releaseSignature,
}: DhrDossierModalProps) {
  if (!isOpen) return null;

  const handleTriggerBrowserPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-background/90 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-3xl max-w-4xl w-full p-8 shadow-2xl space-y-6 my-8 print:p-0 print:border-none print:shadow-none animate-in fade-in zoom-in-95">
        {/* Dossier Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/80">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-foreground uppercase">
                {companyProfile.companyName} — {companyProfile.facilityUnit}
              </h2>
              <p className="text-xs text-muted-foreground">
                Electronic Device History Record (eDHR) Dossier • {companyProfile.qualityStandard}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <Button size="sm" onClick={handleTriggerBrowserPrint} className="gap-1.5 text-xs font-semibold">
              <Printer className="h-3.5 w-3.5" /> Print / Save as PDF
            </Button>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Dossier Body */}
        <div className="space-y-6 text-xs text-foreground">
          {/* Certificate of Conformance Banner */}
          <div className="p-4 rounded-2xl bg-muted/30 border border-border text-center space-y-1">
            <div className="font-extrabold text-sm uppercase text-primary tracking-wide">
              Certificate of Quality Conformance (CoC)
            </div>
            <p className="text-[11px] text-muted-foreground max-w-xl mx-auto">
              This document certifies that the surgical implant identified below was manufactured, inspected, passivated, and packaged in complete compliance with {companyProfile.companyName} Device Master Record and {companyProfile.qualityStandard} quality standards.
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl border border-border/80 bg-card">
            <div>
              <span className="text-muted-foreground block text-[10px] uppercase font-bold">Product</span>
              <span className="font-bold text-foreground">{runcard.productName}</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[10px] uppercase font-bold">Runcard ID</span>
              <span className="font-bold font-mono text-foreground">{runcard.id}</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[10px] uppercase font-bold">Material Lot</span>
              <span className="font-bold font-mono text-foreground">LOT-TI-26-881</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-[10px] uppercase font-bold">Current Stage</span>
              <span className="font-bold text-foreground capitalize">{runcard.currentStage.replace(/_/g, " ")}</span>
            </div>
          </div>

          {/* Summary of Process Verification Gates */}
          <div className="space-y-2">
            <div className="font-bold text-xs uppercase text-muted-foreground">
              Manufacturing & Quality Gates Audit Trail
            </div>
            <div className="border border-border/80 rounded-xl overflow-hidden divide-y divide-border/60">
              <div className="p-2.5 flex justify-between items-center bg-card">
                <span>1. Raw Material Mill Test Certificate (MTC) Heat #HEAT-CP-99410</span>
                <Badge variant="success">ASTM F136 Certified</Badge>
              </div>
              <div className="p-2.5 flex justify-between items-center bg-muted/20">
                <span>2. Bio-Design Freeze & 3D Anatomical Reconstruction</span>
                <Badge variant="success">Locked & Verified</Badge>
              </div>
              <div className="p-2.5 flex justify-between items-center bg-card">
                <span>3. 5-Axis CNC / Swiss Machining Cycle</span>
                <Badge variant="success">Tool Wear & Coolant PASS</Badge>
              </div>
              <div className="p-2.5 flex justify-between items-center bg-muted/20">
                <span>4. Metrology & Mitutoyo Digital Inspection</span>
                <Badge variant="success">Zero Dimensional Defects</Badge>
              </div>
              <div className="p-2.5 flex justify-between items-center bg-card">
                <span>5. Multi-Stage ASTM F86 Ultrasonic Chemical Passivation</span>
                <Badge variant="success">Zero Free Iron PASS</Badge>
              </div>
              <div className="p-2.5 flex justify-between items-center bg-muted/20">
                <span>6. GS1 DataMatrix UDI Fiber Laser Annealing</span>
                <Badge variant="success">ISO/IEC 15415 Grade A</Badge>
              </div>
              <div className="p-2.5 flex justify-between items-center bg-card">
                <span>7. ISO Class 7 Cleanroom Double-Tyvek Sterile Barrier Seal</span>
                <Badge variant="success">Validated Heat Seal</Badge>
              </div>
            </div>
          </div>

          {/* Regulatory Signature Footer */}
          <div className="p-4 rounded-xl border border-dashed border-border flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-muted-foreground block">QA Release Electronic Seal</span>
              <span className="font-bold text-foreground">
                {releaseSignature ? releaseSignature.signerName : "Pending Final Authorization"}
              </span>
              {releaseSignature && (
                <div className="text-[10px] font-mono text-muted-foreground">
                  Timestamp: {releaseSignature.timestamp} | SHA-256: {releaseSignature.hash.slice(0, 24)}...
                </div>
              )}
            </div>
            <Badge variant={releaseSignature ? "success" : "warning"}>
              {releaseSignature ? "21 CFR PART 11 COMPLIANT" : "AWAITING RELEASE"}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
