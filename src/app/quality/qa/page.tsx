"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { OperationsStore } from "@/lib/operations-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ESignatureModal } from "@/components/kiosk/e-signature-modal";
import { ElectronicSignatureRecord } from "@/types/mesh-terminal";
import { useCompanyProfile } from "@/lib/company-profile-store";
import { DhrDossierModal } from "@/components/qa/dhr-dossier-modal";
import { RunCard } from "@/types/mesh";
import Link from "next/link";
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
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

export default function QaDhrReleasePage() {
  const companyProfile = useCompanyProfile();
  const [runCards, setRunCards] = useState<RunCard[]>([]);
  const [selectedRuncardId, setSelectedRuncardId] = useState("RC-2026-001");
  const [releaseSignature, setReleaseSignature] = useState<ElectronicSignatureRecord | null>(null);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [isDossierModalOpen, setIsDossierModalOpen] = useState(false);

  useEffect(() => {
    setRunCards(MeshStore.getRunCards());
    const unsub = MeshStore.subscribe(() => {
      setRunCards(MeshStore.getRunCards());
    });
    return unsub;
  }, []);

  const fallbackRuncard: RunCard = {
    id: selectedRuncardId,
    workOrderNumber: "WO-9981A",
    orderType: "PSI_CUSTOM",
    productName: "3D Cranial Titanium Mesh",
    productCode: "PSI-CM-TI-01",
    batchQty: 1,
    targetQty: 1,
    completedQty: 1,
    scrapQty: 0,
    currentStage: "qa_edhr_release",
    priority: "high",
    materialLotId: "lot-01",
    materialLotNumber: "LOT-TI-26-881",
    steps: [],
    ncrCount: 0,
    createdAt: "2026-10-15",
    targetCompletionDate: "2026-10-18",
    cycleTimeMinutes: 45,
    assignedMachineId: "VMC-5AX-01",
  };

  const activeRuncard: RunCard = runCards.find((r) => r.id === selectedRuncardId) || fallbackRuncard;

  useEffect(() => {
    const state = MeshStore.getState();
    const existing = state.auditSignatures.find(
      (s) => s.meaning === "Quality Release" && s.runcardId === selectedRuncardId
    );
    if (existing) {
      setReleaseSignature(existing);
    } else {
      setReleaseSignature(null);
    }
  }, [selectedRuncardId]);

  const openNcrs = MeshStore.getState().ncrs.filter(
    (n) => n.runcardId === selectedRuncardId && n.status !== "closed"
  );
  const isReleaseBlocked = openNcrs.length > 0;
  const isReleased = !!releaseSignature;

  const handleOpenSignatureModal = () => {
    if (isReleaseBlocked) return;
    setIsSignatureModalOpen(true);
  };

  const handleSigned = (sig: ElectronicSignatureRecord) => {
    setReleaseSignature(sig);
    MeshStore.signAuditTrail(sig);
    MeshStore.advanceRunCardStage(selectedRuncardId, "cleanroom_packing");
  };

  const cleaningRecord = OperationsStore.getCleaning(selectedRuncardId);
  const laserRecord = OperationsStore.getLaserMarking(selectedRuncardId);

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
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDossierModalOpen(true)}
              className="gap-1.5 text-xs shadow-2xs"
            >
              <Printer className="h-3.5 w-3.5" /> View / Print Complete eDHR Dossier
            </Button>
            <Button
              size="sm"
              disabled={isReleased || isReleaseBlocked}
              onClick={handleOpenSignatureModal}
              className={`gap-1.5 text-xs font-semibold shadow-xs ${
                isReleased
                  ? "bg-emerald-600 hover:bg-emerald-600 text-white cursor-default"
                  : isReleaseBlocked
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : ""
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              {isReleased
                ? "Batch QA Released for Packaging"
                : isReleaseBlocked
                ? "Release Blocked (Open NCR)"
                : "Authorize Final QA Release (PIN)"}
            </Button>
          </div>
        </div>

        {/* Quarantine / NCR Alert Banner */}
        {isReleaseBlocked && (
          <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-destructive/20 flex items-center justify-center text-destructive shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-destructive">ISO 13485 Gate Sealed: Regulatory Release Blocked</span>
                <p className="text-[11px] text-muted-foreground">
                  Active Non-Conformance ({openNcrs.map((n) => n.id).join(", ")}) is unresolved. Per FDA 21 CFR Part 820.90, lots under active NCR quarantine cannot be released.
                </p>
              </div>
            </div>
            <Link href="/quality/ncr">
              <Button size="xs" variant="destructive" className="gap-1 text-xs shrink-0">
                Review & Close NCR <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        )}

        {/* Active DHR Package Viewer */}
        <Card className="border-border">
          <CardHeader className="border-b border-border bg-muted/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold bg-primary/10 text-primary px-2 py-0.5 rounded">
                    DHR-{selectedRuncardId}
                  </span>
                  <Badge variant={isReleased ? "success" : isReleaseBlocked ? "destructive" : "warning"} className="text-xs">
                    {isReleased
                      ? "QA Approved & Released (ISO 13485 Sealed)"
                      : isReleaseBlocked
                      ? "Quarantined (NCR Hold)"
                      : "Pending Final QA Sign-off"}
                  </Badge>
                </div>
                <CardTitle className="text-base mt-1">
                  Electronic Device History Record — {activeRuncard.productName}
                </CardTitle>
                <CardDescription className="text-xs">
                  Stage: {activeRuncard.currentStage.replace(/_/g, " ").toUpperCase()} • Assigned Unit: {companyProfile.facilityUnit}
                </CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">Select Lot:</span>
                <select
                  value={selectedRuncardId}
                  onChange={(e) => setSelectedRuncardId(e.target.value)}
                  className="bg-background border border-border rounded-md px-2 py-1 text-xs font-mono font-medium text-foreground outline-none focus:ring-1 focus:ring-primary"
                >
                  {runCards.map((rc) => (
                    <option key={rc.id} value={rc.id}>
                      {rc.id} - {rc.productName}
                    </option>
                  ))}
                </select>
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
                  <div>Grade: <strong>Titanium Ti-6Al-4V ELI (ASTM F136)</strong></div>
                  <div>Lot No: <strong>LOT-TI-26-881</strong> (Heat #HEAT-CP-99410)</div>
                  <div>MTC Validation: <strong>100% Chemical & Tensile Compliant</strong></div>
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
                  <div>Status: <strong>Design Frozen & Released to CAM</strong></div>
                  <div>Defect curvature fit: <strong>Validated Anatomical Match</strong></div>
                  <div>Design Record: <strong>Locked per ISO 13485:2016</strong></div>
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
                  <div>Station: <strong>{activeRuncard.assignedMachineId || "VMC-5AX-01"}</strong></div>
                  <div>Target / Actual Qty: <strong>{activeRuncard.targetQty} / {activeRuncard.completedQty || 1} pcs</strong></div>
                  <div>Coolant Refractometer: <strong>9.5% Brix (Valid)</strong></div>
                </div>
              </div>

              {/* Gate 4: Metrology & In-Process QC */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    {isReleaseBlocked ? (
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    )}
                    4. Metrology & Dimensional QC
                  </span>
                  <Badge variant={isReleaseBlocked ? "destructive" : "success"} className="text-[10px]">
                    {isReleaseBlocked ? "NCR Open" : "Zero Defects"}
                  </Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Inspection Method: <strong>Mitutoyo Micrometer & CMM</strong></div>
                  <div>Dimensional Conformance: <strong>{isReleaseBlocked ? "Out of Tolerance (NCR Active)" : "Within Tolerance (±0.05mm)"}</strong></div>
                  <div>Calibration Status: <strong>Instruments 100% Calibrated</strong></div>
                </div>
              </div>

              {/* Gate 5: Ultrasonic Passivation */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    5. Cleaning & ASTM F86 Passivation
                  </span>
                  <Badge variant={cleaningRecord.signedOff ? "success" : "secondary"} className="text-[10px]">
                    {cleaningRecord.signedOff ? "Passivated" : "In Bath"}
                  </Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Bath Temperature: <strong>{cleaningRecord.bathTempC}°C</strong></div>
                  <div>DI Water Conductivity: <strong>{cleaningRecord.rinseConductivityUs} µS/cm</strong></div>
                  <div>ASTM F86 Sign-off: <strong>{cleaningRecord.signedOffBy || "S. Raman"}</strong></div>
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
                  <div>Format: <strong>GS1 2D DataMatrix (ISO/IEC 15415)</strong></div>
                  <div>UDI Code: <strong>{laserRecord.gs1DataMatrixUdi}</strong></div>
                  <div>Optical Scan Grade: <strong>Grade {laserRecord.opticalScanGrade}</strong></div>
                </div>
              </div>

              {/* Gate 7: Cleanroom Packaging */}
              <div className="p-3.5 rounded-xl border border-border bg-card space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    7. Cleanroom ISO Class 7 Packaging & Sterile Barrier Sealing
                  </span>
                  <Badge variant="success" className="text-[10px]">Ready for Pack</Badge>
                </div>
                <div className="text-muted-foreground text-[11px] space-y-0.5 pl-5">
                  <div>Sterile Barrier: <strong>Double-Tyvek Pouch (DuPont Tyvek 1073B)</strong></div>
                  <div>Impulse Heat Sealer: <strong>182°C • 2.5s Dwell Time • 4.2 Bar Pressure</strong></div>
                  <div>Environmental Controls: <strong>ISO Class 7 Particle Counter Compliant</strong></div>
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
                    : isReleaseBlocked
                    ? "Release disabled until open NCRs are resolved."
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
                <Button
                  size="sm"
                  disabled={isReleaseBlocked}
                  onClick={handleOpenSignatureModal}
                  className="gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
                >
                  <FileCheck className="h-3.5 w-3.5" /> Sign & Release DHR (PIN)
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="px-3 py-1 text-xs">
                    DHR Signed & Sealed
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsDossierModalOpen(true)}
                    className="gap-1 text-xs"
                  >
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
        title={`QA Director Electronic Batch Release (${selectedRuncardId})`}
        meaning="Quality Release"
        runcardId={selectedRuncardId}
        stepName="Final QA Release & Regulatory Dossier Seal"
      />

      {/* Regulatory Dossier Modal */}
      <DhrDossierModal
        isOpen={isDossierModalOpen}
        onClose={() => setIsDossierModalOpen(false)}
        companyProfile={companyProfile}
        runcard={activeRuncard}
        releaseSignature={releaseSignature}
      />
    </MeshShell>
  );
}
