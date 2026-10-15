"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileBadge,
  ShieldCheck,
  CheckCircle2,
  FileCheck,
  Download,
  Lock,
  Printer,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function QaDhrReleasePage() {
  const [isReleased, setIsReleased] = useState(false);
  const [qaSignature, setQaSignature] = useState("");

  const handleReleaseDhr = () => {
    setIsReleased(true);
    setQaSignature("Dr. K. Swaminathan, Quality Assurance Director (Digital ID: QA-DIR-001)");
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
              Electronic Device History Record (eDHR), ISO 13485 / MDR / 21 CFR Part 11 Batch Release.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Printer className="h-3.5 w-3.5" /> Print DHR Dossier
            </Button>
            <Button
              size="sm"
              disabled={isReleased}
              onClick={handleReleaseDhr}
              className={`gap-1.5 text-xs ${isReleased ? "bg-emerald-600 text-white" : ""}`}
            >
              <Lock className="h-3.5 w-3.5" />
              {isReleased ? "Batch QA Released for Packaging" : "Authorize Final QA Release"}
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
                    {isReleased ? "QA Approved & Released" : "Pending Final QA Sign-off"}
                  </Badge>
                </div>
                <CardTitle className="text-base mt-1">
                  Electronic Device History Record — 3D Cranial Titanium Mesh
                </CardTitle>
                <CardDescription className="text-xs">
                  Case: SURGE-REQ-9840 | Patient: Anita M. | Surgeon: Dr. Anita (AIIMS)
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
              <div className="p-3 rounded-lg border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    1. Raw Material Verification
                  </span>
                  <Badge variant="success" className="text-[10px]">Verified</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Grade: <strong>Titanium Ti-6Al-4V ELI (ASTM F136)</strong></div>
                  <div>Lot No: <strong>LOT-TI-26-881</strong> (Heat #HEAT-CP-99410)</div>
                  <div>Spectrometry & MTC Chemical Composition: <strong>PASS</strong></div>
                </div>
              </div>

              {/* Gate 2: CAD Bio-Design Review */}
              <div className="p-3 rounded-lg border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    2. Bio-Design Freeze & Clinical Review
                  </span>
                  <Badge variant="success" className="text-[10px]">Dual-Signed</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Approved by: <strong>Dr. Arvind (Bio-CAD Lead) & Medical Consultant</strong></div>
                  <div>Defect curvature fit: <strong>99.4% anatomical match</strong></div>
                  <div>Revision status: <strong>Locked (v2.1)</strong></div>
                </div>
              </div>

              {/* Gate 3: Machine Run & CAM Program */}
              <div className="p-3 rounded-lg border border-border bg-card space-y-1.5">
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
                  <div>Coolant Refractometer: <strong>9.5% Brix (Non-chlorinated)</strong></div>
                </div>
              </div>

              {/* Gate 4: Metrology & In-Process QC */}
              <div className="p-3 rounded-lg border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    4. Metrology & Dimensional QC
                  </span>
                  <Badge variant="success" className="text-[10px]">Zero Defects</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Perimeter Span: <strong>94.24 mm (Nominal: 94.20 ± 0.10)</strong></div>
                  <div>Instrument: <strong>Mitutoyo Caliper CAL-002 (Calibrated)</strong></div>
                  <div>Inspector: <strong>M. Faisal (QC Lead)</strong></div>
                </div>
              </div>

              {/* Gate 5: Ultrasonic Passivation */}
              <div className="p-3 rounded-lg border border-border bg-card space-y-1.5">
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
                  <div>Bioburden particulate level: <strong>Within Cleanroom Class 7 Limits</strong></div>
                </div>
              </div>

              {/* Gate 6: Laser Marking & UDI Verification */}
              <div className="p-3 rounded-lg border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    6. UDI Laser Marking & Scan
                  </span>
                  <Badge variant="success" className="text-[10px]">Grade A</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Format: <strong>GS1 2D DataMatrix (ISO 15415 Grade A)</strong></div>
                  <div>Serial No: <strong>DRP05-001 / Lot LOT-TI-26-881</strong></div>
                  <div>Mark depth: <strong>12 µm (Thermal anneal without micro-cracking)</strong></div>
                </div>
              </div>
            </div>

            {/* QA Signature Box */}
            <div className="p-4 rounded-xl border border-border bg-muted/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-sm flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  ISO 13485:2016 Regulatory Batch Authorization
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {isReleased
                    ? `Authorized by ${qaSignature} on ${new Date().toLocaleString()}`
                    : "Awaiting digital cryptographic signature of QA Director."}
                </div>
              </div>

              {!isReleased ? (
                <Button size="sm" onClick={handleReleaseDhr} className="gap-1.5 text-xs">
                  <FileCheck className="h-3.5 w-3.5" /> Sign & Release DHR
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="px-3 py-1 text-xs">
                    DHR Signed & Sealed
                  </Badge>
                  <Button variant="outline" size="sm" className="gap-1 text-xs">
                    <Download className="h-3.5 w-3.5" /> Certificate of Conformance (CoC)
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </MeshShell>
  );
}
