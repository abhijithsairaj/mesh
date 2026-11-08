"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ESignatureModal } from "@/components/kiosk/e-signature-modal";
import { ElectronicSignatureRecord } from "@/types/mesh-terminal";
import {
  FileBadge,
  ShieldCheck,
  CheckCircle2,
  FileCheck,
  Download,
  Lock,
  Printer,
  Sparkles,
  QrCode,
  Hash,
  X,
  Award,
  Layers,
  Thermometer,
  Wind,
} from "lucide-react";

export default function QaDhrReleasePage() {
  const [isReleased, setIsReleased] = useState(false);
  const [releaseSignature, setReleaseSignature] = useState<ElectronicSignatureRecord | null>(null);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);

  useEffect(() => {
    // Check if an existing QA release signature exists in MeshStore
    const state = MeshStore.getState();
    const existing = state.auditSignatures.find(
      (s) => s.meaning === "Quality Release" && s.runcardId === "RC-2026-001"
    );
    if (existing) {
      setReleaseSignature(existing);
      setIsReleased(true);
    }
  }, []);

  const handleOpenSignatureModal = () => {
    setIsSignatureModalOpen(true);
  };

  const handleSigned = (sig: ElectronicSignatureRecord) => {
    setReleaseSignature(sig);
    setIsReleased(true);
  };

  const handlePrintDossier = () => {
    setIsDossierModalOpen(true);
  };

  const handleTriggerBrowserPrint = () => {
    window.print();
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FileBadge className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                QA Regulatory Release & eDHR Verification
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Electronic Device History Record (eDHR), ISO 13485:2016 / EU MDR / 21 CFR Part 11 Batch Release.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrintDossier} className="gap-1.5 text-xs shadow-2xs">
              <Printer className="h-3.5 w-3.5" /> View / Print Complete eDHR Dossier
            </Button>
            <Button
              size="sm"
              disabled={isReleased}
              onClick={handleOpenSignatureModal}
              className={`gap-1.5 text-xs font-semibold shadow-xs ${
                isReleased ? "bg-emerald-600 hover:bg-emerald-600 text-white cursor-default" : ""
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              {isReleased ? "Batch QA Released for Packaging" : "Authorize Final QA Release (PIN)"}
            </Button>
          </div>
        </div>

        {/* Active DHR Package Viewer */}
        <Card className="border-border">
          <CardHeader className="border-b border-border bg-muted/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded">
                    DHR-2026-001-PSI
                  </span>
                  <Badge variant={isReleased ? "success" : "warning"} className="text-xs">
                    {isReleased ? "QA Approved & Released (ISO 13485 Sealed)" : "Pending Final QA Sign-off"}
                  </Badge>
                </div>
                <CardTitle className="text-base mt-1">
                  Electronic Device History Record — 3D Cranial Titanium Mesh
                </CardTitle>
                <CardDescription className="text-xs">
                  Case: SURGE-REQ-9840 | Patient: Anita M. | Surgeon: Dr. Anita (AIIMS) | UDI: (01)08901234567890(17)311026(10)LOT-TI-26-881(21)DRP05-001
                </CardDescription>
              </div>

              <div className="text-right text-xs">
                <span className="text-muted-foreground block text-[11px]">Manufacture Date</span>
                <span className="font-semibold text-foreground">October 15, 2026</span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-6 text-xs">
            {/* 7 Immutable Verification Gates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Gate 1: Material Genealogy */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    1. Raw Material Verification & Heat Trace
                  </span>
                  <Badge variant="success" className="text-[10px]">Verified</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Grade: <strong>Titanium Ti-6Al-4V ELI (ASTM F136 / ISO 5832-3)</strong></div>
                  <div>Lot No: <strong>LOT-TI-26-881</strong> (Heat #HEAT-CP-99410)</div>
                  <div>Supplier: <strong>Carpenter Technology Medical</strong> (MTC Validated)</div>
                </div>
              </div>

              {/* Gate 2: CAD Bio-Design Review */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    2. Bio-Design Freeze & Clinical Review
                  </span>
                  <Badge variant="success" className="text-[10px]">Dual-Signed</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Approved by: <strong>Dr. Arvind (Bio-CAD Lead) & Clinical Consultant</strong></div>
                  <div>Defect curvature fit: <strong>99.4% anatomical match to AIIMS CT Scan</strong></div>
                  <div>Revision status: <strong>Locked (v2.1)</strong></div>
                </div>
              </div>

              {/* Gate 3: Machine Run & CAM Program */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    3. CNC Machining & EDM Execution
                  </span>
                  <Badge variant="success" className="text-[10px]">Completed</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Stations: <strong>DMG Mori 5-Axis (VMC-5AX-01) & Sodick Wire EDM</strong></div>
                  <div>Operator: <strong>Arun Nair (Badge ID: OP-881)</strong></div>
                  <div>Coolant Refractometer: <strong>9.5% Brix (Bactericide-free synthetic)</strong></div>
                </div>
              </div>

              {/* Gate 4: Metrology & In-Process QC */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    4. Metrology & Dimensional QC
                  </span>
                  <Badge variant="success" className="text-[10px]">Zero Defects</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Perimeter Span: <strong>94.24 mm (Nominal: 94.20 ± 0.10)</strong></div>
                  <div>Apex Thickness: <strong>1.22 mm (Nominal: 1.20 ± 0.05)</strong></div>
                  <div>Instrument: <strong>Mitutoyo Caliper CAL-002 & Micrometer CAL-004</strong></div>
                </div>
              </div>

              {/* Gate 5: Ultrasonic Passivation */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    5. Cleaning & ASTM F86 Passivation
                  </span>
                  <Badge variant="success" className="text-[10px]">Passivated</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Process: <strong>Ultrasonic Degrease + Nitric Acid Bath 55°C</strong></div>
                  <div>DI Water Conductivity: <strong>1.2 µS/cm (&lt; 5.0 µS/cm threshold)</strong></div>
                  <div>ASTM F86 Cupric Sulfate Test: <strong>Zero free iron detected (PASS)</strong></div>
                </div>
              </div>

              {/* Gate 6: Laser Marking & UDI Verification */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    6. UDI Laser Marking & Verification
                  </span>
                  <Badge variant="success" className="text-[10px]">Grade A</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Format: <strong>GS1 2D DataMatrix (ISO/IEC 15415 Grade A)</strong></div>
                  <div>Serial No: <strong>DRP05-001 / Lot LOT-TI-26-881</strong></div>
                  <div>Mark depth: <strong>12 µm (Annealing without pitting)</strong></div>
                </div>
              </div>

              {/* Gate 7: Cleanroom Packaging */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    7. Cleanroom ISO Class 7 Packaging & Sterile Barrier Sealing
                  </span>
                  <Badge variant="success" className="text-[10px]">Validated</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Sterile Barrier: <strong>Double-Tyvek Pouch (DuPont Tyvek 1073B)</strong></div>
                  <div>Impulse Heat Sealer: <strong>182°C • 2.5s Dwell Time • 4.2 Bar Pressure (PASS)</strong></div>
                  <div>Ambient Particulates: <strong>84,200 particles/m³ @ 0.5µm (Spec: &lt; 352,000 for Class 7)</strong></div>
                </div>
              </div>
            </div>

            {/* QA Signature Box */}
            <div className="p-4 rounded-2xl border border-border bg-muted/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  ISO 13485:2016 Regulatory Batch Authorization
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {isReleased && releaseSignature
                    ? `Sealed by ${releaseSignature.signerName} (${releaseSignature.signerRole}) [Badge: ${releaseSignature.badgeId}] at ${releaseSignature.timestamp}`
                    : "Awaiting digital cryptographic signature of QA Director under 21 CFR Part 11."}
                </div>
                {releaseSignature && (
                  <div className="flex items-center gap-1 mt-1 text-[10px] font-mono text-primary">
                    <Hash className="h-3 w-3" />
                    <span>{releaseSignature.hash}</span>
                  </div>
                )}
              </div>

              {!isReleased ? (
                <Button size="sm" onClick={handleOpenSignatureModal} className="gap-1.5 text-xs font-semibold shadow-xs">
                  <FileCheck className="h-3.5 w-3.5" /> Sign & Release DHR (PIN)
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="px-3 py-1 text-xs">
                    DHR Signed & Sealed
                  </Badge>
                  <Button variant="outline" size="sm" onClick={handlePrintDossier} className="gap-1 text-xs">
                    <Download className="h-3.5 w-3.5" /> CoC & Batch Dossier
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 21 CFR Part 11 Electronic Signature Modal */}
      <ESignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        onSigned={handleSigned}
        title="QA Director Electronic Batch Release (eDHR-2026-001)"
        meaning="Quality Release"
        runcardId="RC-2026-001"
        stepName="Final QA Release & Regulatory Dossier Seal"
      />

      {/* Regulatory Dossier Printable Modal */}
      {isDossierModalOpen && (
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
                    Jayon Surgical Systems — Unit 1
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Electronic Device History Record (eDHR) Dossier • ISO 13485:2016 / 21 CFR Part 820
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 print:hidden">
                <Button size="sm" onClick={handleTriggerBrowserPrint} className="gap-1.5 text-xs font-semibold">
                  <Printer className="h-3.5 w-3.5" /> Print / Save as PDF
                </Button>
                <button
                  onClick={() => setIsDossierModalOpen(false)}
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
                  This document certifies that the patient-specific titanium surgical implant identified below was manufactured, inspected, passivated, and packaged in complete compliance with Jayon Surgical Systems DMR-PSI-001 and ISO 13485:2016 quality standards.
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl border border-border/80 bg-card">
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Product</span>
                  <span className="font-bold text-foreground">3D Cranial Titanium Mesh</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Runcard ID</span>
                  <span className="font-bold font-mono text-foreground">RC-2026-001</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Material Lot</span>
                  <span className="font-bold font-mono text-foreground">LOT-TI-26-881</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Hospital & Surgeon</span>
                  <span className="font-bold text-foreground">AIIMS (Dr. Anita)</span>
                </div>
              </div>

              {/* Summary of 7 Process Verification Gates */}
              <div className="space-y-2">
                <div className="font-bold text-xs uppercase text-muted-foreground">Manufacturing & Quality Gates Audit Trail</div>
                <div className="border border-border/80 rounded-xl overflow-hidden divide-y divide-border/60">
                  <div className="p-2.5 flex justify-between items-center bg-card">
                    <span>1. Raw Material Mill Test Certificate (MTC) Heat #HEAT-CP-99410</span>
                    <Badge variant="success">ASTM F136 Certified</Badge>
                  </div>
                  <div className="p-2.5 flex justify-between items-center bg-muted/20">
                    <span>2. Bio-Design Freeze & 3D CT Curvature Anatomical Reconstruction</span>
                    <Badge variant="success">99.4% Fit Approved</Badge>
                  </div>
                  <div className="p-2.5 flex justify-between items-center bg-card">
                    <span>3. DMG Mori 5-Axis VMC & Sodick Wire EDM Machining Cycle</span>
                    <Badge variant="success">Zero Tool Defect</Badge>
                  </div>
                  <div className="p-2.5 flex justify-between items-center bg-muted/20">
                    <span>4. Mitutoyo Dimensional Metrology Inspection (Span: 94.24mm vs 94.20mm)</span>
                    <Badge variant="success">Tolerance PASS</Badge>
                  </div>
                  <div className="p-2.5 flex justify-between items-center bg-card">
                    <span>5. ASTM F86 Ultrasonic Degreasing & Nitric Passivation</span>
                    <Badge variant="success">1.2 µS/cm DI Water</Badge>
                  </div>
                  <div className="p-2.5 flex justify-between items-center bg-muted/20">
                    <span>6. Direct Part Fiber Laser GS1 2D DataMatrix Annealing</span>
                    <Badge variant="success">Grade A Verified</Badge>
                  </div>
                  <div className="p-2.5 flex justify-between items-center bg-card">
                    <span>7. ISO Class 7 Cleanroom Double-Tyvek Sterile Barrier Sealing</span>
                    <Badge variant="success">182°C Validated</Badge>
                  </div>
                </div>
              </div>

              {/* Cryptographic Part 11 Stamp Box */}
              <div className="p-4 rounded-xl border-2 border-emerald-500/30 bg-emerald-500/5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    21 CFR Part 11 Electronic Signature Stamp
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded">
                    AUTHENTICATED
                  </span>
                </div>
                <div className="text-[11px] text-muted-foreground space-y-0.5">
                  <div>
                    Signer: <strong>{releaseSignature?.signerName || "Dr. K. Swaminathan"}</strong> ({releaseSignature?.signerRole || "Quality Assurance Director"})
                  </div>
                  <div>
                    Badge ID: <strong className="font-mono">{releaseSignature?.badgeId || "QA-DIR-001"}</strong>
                  </div>
                  <div>
                    Timestamp: <strong className="font-mono">{releaseSignature?.timestamp || "2026-10-15T10:30:00Z"}</strong>
                  </div>
                  <div className="pt-1 font-mono text-[10px] text-primary break-all">
                    Record Checksum: {releaseSignature?.hash || "SHA256:7F83B1657FF1FC53B92DC18148A1D65DFC2D4B1FA3D677284ADDD200126D9069"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </MeshShell>
  );
}
