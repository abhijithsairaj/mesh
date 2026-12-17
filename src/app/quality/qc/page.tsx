"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InspectionLog, RunCard } from "@/types/mesh";
import { SpcControlChart } from "@/components/qc/spc-control-chart";
import {
  CheckCircle2,
  AlertCircle,
  Plus,
  Scale,
  Microscope,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Bluetooth,
  Radio,
  FileCheck,
} from "lucide-react";

export default function QualityControlPage() {
  const [logs, setLogs] = useState<InspectionLog[]>([]);
  const [runCards, setRunCards] = useState<RunCard[]>([]);
  const [autoLaunchNcr, setAutoLaunchNcr] = useState(true);
  const [ncrNotice, setNcrNotice] = useState<string | null>(null);
  const [releaseNotice, setReleaseNotice] = useState<string | null>(null);

  // New inspection form states
  const [runcardId, setRuncardId] = useState("RC-2026-001");
  const [dimensionName, setDimensionName] = useState("Thickness at Mesh Apex (mm)");
  const [targetNominal, setTargetNominal] = useState(1.20);
  const [tolerance, setTolerance] = useState(0.05);
  const [actualMeasured, setActualMeasured] = useState(1.22);
  const [instrument, setInstrument] = useState("Mitutoyo Digimatic Micrometer 0-25mm (CAL-004)");
  const [inspector, setInspector] = useState("M. Faisal (QC Lead)");

  useEffect(() => {
    setLogs(MeshStore.getState().inspectionLogs);
    setRunCards(MeshStore.getRunCards());
    const unsub = MeshStore.subscribe(() => {
      setLogs(MeshStore.getState().inspectionLogs);
      setRunCards(MeshStore.getRunCards());
    });
    return unsub;
  }, []);

  const isPass = Math.abs(actualMeasured - targetNominal) <= tolerance;

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: InspectionLog = {
      id: "insp-" + (logs.length + 1),
      runcardId,
      stepName: "In-Process Dimensional Inspection",
      dimensionName,
      targetNominal,
      upperTolerance: tolerance,
      lowerTolerance: -tolerance,
      actualMeasured,
      instrumentUsed: instrument,
      isPass,
      inspectorName: inspector,
      recordedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };

    const { autoCreatedNcr } = MeshStore.recordInspection(newLog, !isPass && autoLaunchNcr);

    if (autoCreatedNcr) {
      setNcrNotice(`Auto-Launched ${autoCreatedNcr.id}: Lot quarantined under Non-Conformance review.`);
    } else {
      setNcrNotice(null);
    }
  };

  const handleReleaseToQa = () => {
    const hasFail = logs.some((l) => l.runcardId === runcardId && !l.isPass);
    if (hasFail) {
      setReleaseNotice(`Cannot release ${runcardId}: failed dimensional inspection logged. Review NCR first.`);
      setTimeout(() => setReleaseNotice(null), 5000);
      return;
    }

    MeshStore.advanceRunCardStage(runcardId, "qa_edhr_release");
    setReleaseNotice(`Lot ${runcardId} dimensional checks verified. Advanced to QA Regulatory eDHR Release!`);
    setTimeout(() => setReleaseNotice(null), 6000);
  };

  const handleReadBluetoothGauge = () => {
    // Simulates Mitutoyo U-WAVE Bluetooth wireless caliper/micrometer input
    const jitter = Math.random() * 0.035 - 0.015;
    const reading = Number((targetNominal + jitter).toFixed(3));
    setActualMeasured(reading);
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-border/70">
          <div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Quality Control (QC) & Metrology Lab
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              First Article Inspection (FAI), In-Process Dimensional Checks & Final CMM Coordinate Reports.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={handleReleaseToQa}
              className="gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white active:scale-[0.97]"
            >
              <FileCheck className="h-3.5 w-3.5" /> Release Lot to QA eDHR
            </Button>
            <Badge variant="success" className="px-2.5 py-1 text-xs font-semibold">
              Metrology Calibration: 100% Current
            </Badge>
          </div>
        </div>

        {releaseNotice && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>{releaseNotice}</span>
            </div>
            <Link href="/quality/qa" className="underline hover:opacity-80">
              Go to QA Release Page &rarr;
            </Link>
          </div>
        )}

        {/* Input Form & Real-time Tolerance Calculator */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="border-border/70 bg-card shadow-xs">
            <CardHeader className="pb-3 border-b border-border/70">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Microscope className="h-4 w-4 text-primary" />
                Log Dimensional Inspection
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleAddLog} className="space-y-3.5 text-xs">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground block">
                    Runcard Number
                  </label>
                  <select
                    value={runcardId}
                    onChange={(e) => setRuncardId(e.target.value)}
                    className="w-full bg-muted/40 border border-border/80 rounded-lg p-2 font-mono text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
                  >
                    {runCards.length > 0 ? (
                      runCards.map((rc) => (
                        <option key={rc.id} value={rc.id}>
                          {rc.id}: {rc.productName} ({rc.currentStage.replace(/_/g, " ")})
                        </option>
                      ))
                    ) : (
                      <option value="RC-2026-001">RC-2026-001: Cranial Mesh Ti (PSI)</option>
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground block">
                    Dimension / Feature Name
                  </label>
                  <Input
                    value={dimensionName}
                    onChange={(e) => setDimensionName(e.target.value)}
                    className="text-xs h-8 bg-background border-border/80"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-muted-foreground block">
                      Nominal (mm)
                    </label>
                    <Input
                      type="number"
                      step="0.001"
                      value={targetNominal}
                      onChange={(e) => setTargetNominal(Number(e.target.value))}
                      className="text-xs h-8 font-mono tabular-nums bg-background border-border/80"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-muted-foreground block">
                      Tol (± mm)
                    </label>
                    <Input
                      type="number"
                      step="0.001"
                      value={tolerance}
                      onChange={(e) => setTolerance(Number(e.target.value))}
                      className="text-xs h-8 font-mono tabular-nums bg-background border-border/80"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-semibold text-muted-foreground block">
                      Actual (mm)
                    </label>
                    <Input
                      type="number"
                      step="0.001"
                      value={actualMeasured}
                      onChange={(e) => setActualMeasured(Number(e.target.value))}
                      className="text-xs h-8 font-mono font-bold tabular-nums bg-background border-primary/50 text-foreground"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground block">
                    Measuring Instrument
                  </label>
                  <select
                    value={instrument}
                    onChange={(e) => setInstrument(e.target.value)}
                    className="w-full bg-muted/40 border border-border/80 rounded-lg p-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="Mitutoyo Digimatic Micrometer 0-25mm (CAL-004)">
                      Mitutoyo Digimatic Micrometer (CAL-004)
                    </option>
                    <option value="Mitutoyo Digimatic Caliper 150mm (CAL-002)">
                      Mitutoyo Digimatic Caliper (CAL-002)
                    </option>
                    <option value="Zeiss Coordinate Measuring Machine (CMM-01)">
                      Zeiss Coordinate Measuring Machine (CMM-01)
                    </option>
                    <option value="Mitutoyo Laser Scan Micrometer LSM-500S">
                      Mitutoyo Laser Scan Micrometer LSM-500S
                    </option>
                  </select>
                </div>

                {/* Instant Live Tolerance Evaluation */}
                <div
                  className={`p-2.5 rounded-lg border flex items-center justify-between ${
                    isPass
                      ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
                      : "bg-destructive/10 border-destructive/25 text-destructive"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isPass ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                    <span className="font-semibold">{isPass ? "WITHIN SPECIFICATION" : "OUT OF TOLERANCE"}</span>
                  </div>
                  <span className="font-mono text-xs tabular-nums">
                    Δ {(actualMeasured - targetNominal).toFixed(3)} mm
                  </span>
                </div>

                {!isPass && (
                  <label className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-600 dark:text-amber-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoLaunchNcr}
                      onChange={(e) => setAutoLaunchNcr(e.target.checked)}
                      className="rounded text-primary focus:ring-0"
                    />
                    <span className="font-semibold">Auto-Launch NCR & Flag Material for Quarantine</span>
                  </label>
                )}

                {ncrNotice && (
                  <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" /> Quarantine Triggered
                    </div>
                    <p className="text-[11px]">{ncrNotice}</p>
                    <Link
                      href="/quality/ncr"
                      className="inline-flex items-center gap-1 text-[11px] font-bold underline hover:opacity-80 pt-0.5"
                    >
                      <span>View in NCR Disposition Board</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                )}

                {/* Wireless Gauge Secondary Action */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReadBluetoothGauge}
                  className="w-full text-xs h-8 gap-1.5 border-border/80 hover:bg-muted/50 text-muted-foreground hover:text-foreground active:scale-[0.97]"
                >
                  <Bluetooth className="h-3.5 w-3.5 text-primary" /> Capture Wireless Gauge (Mitutoyo U-WAVE)
                </Button>

                {/* Primary High-Intent CTA */}
                <Button type="submit" className="w-full text-xs h-9 font-semibold shadow-xs active:scale-[0.97]">
                  Record Inspection Log
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Right Column: Live SPC Control Chart & Inspection Logs */}
          <div className="lg:col-span-2 space-y-6">
            <SpcControlChart logs={logs} selectedRuncardId={runcardId} />

            {/* Inspection History & FAI Records */}
            <Card className="border-border/70 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/70">
                <CardTitle className="text-sm font-semibold text-foreground">
                  Recorded Inspection Logs & Metrology Sign-offs
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground">
                  All measurements automatically bind to the Device History Record (DHR).
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Runcard</TableHead>
                      <TableHead>Dimension / Feature</TableHead>
                      <TableHead>Nominal & Limits</TableHead>
                      <TableHead>Actual Recorded</TableHead>
                      <TableHead>Instrument</TableHead>
                      <TableHead>Result</TableHead>
                      <TableHead>Inspector</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-xs font-bold text-primary tabular-nums">
                          {log.runcardId}
                        </TableCell>
                        <TableCell className="text-xs font-medium">
                          {log.dimensionName}
                        </TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground tabular-nums">
                          {log.targetNominal.toFixed(2)} ±{log.upperTolerance}mm
                        </TableCell>
                        <TableCell className="text-xs font-mono font-bold tabular-nums">
                          {log.actualMeasured.toFixed(3)} mm
                        </TableCell>
                        <TableCell className="text-[11px] text-muted-foreground truncate max-w-xs">
                          {log.instrumentUsed}
                        </TableCell>
                        <TableCell>
                          <Badge variant={log.isPass ? "success" : "destructive"} className="text-[10px] font-semibold">
                            {log.isPass ? "PASS" : "FAIL"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {log.inspectorName}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MeshShell>
  );
}
