"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CleaningBatch, RunCard } from "@/types/mesh";
import { PassivationCertModal, NewCleaningBatchModal } from "@/components/operations/passivation-modals";
import { MeshStore } from "@/lib/mesh-store";
import { OperationsStore } from "@/lib/operations-store";
import {
  Droplets,
  Timer,
  Thermometer,
  Zap,
  CheckCircle2,
  Plus,
  Play,
  RotateCcw,
  Eye,
  CheckCheck,
  ShieldCheck,
  Layers,
  Sparkles,
} from "lucide-react";

export default function CleaningPassivationPage() {
  const [batches, setBatches] = useState<CleaningBatch[]>([]);
  const [selectedCertBatch, setSelectedCertBatch] = useState<CleaningBatch | null>(null);
  const [isNewBatchOpen, setIsNewBatchOpen] = useState(false);
  const [activeCycleTime, setActiveCycleTime] = useState<number>(842);
  const [isCycleRunning, setIsCycleRunning] = useState(true);

  // Live Runcard state
  const [runCards, setRunCards] = useState<RunCard[]>([]);
  const [selectedRuncardId, setSelectedRuncardId] = useState("RC-2026-001");
  const [signOffNotice, setSignOffNotice] = useState<string | null>(null);

  useEffect(() => {
    setRunCards(MeshStore.getRunCards());
    setBatches(OperationsStore.getCleaningBatches());
    const unsubMesh = MeshStore.subscribe(() => {
      setRunCards(MeshStore.getRunCards());
    });
    const unsubOps = OperationsStore.subscribe(() => {
      setBatches(OperationsStore.getCleaningBatches());
    });
    return () => {
      unsubMesh();
      unsubOps();
    };
  }, []);

  useEffect(() => {
    if (!isCycleRunning) return;
    const interval = setInterval(() => {
      setActiveCycleTime((prev) => (prev > 1 ? prev - 1 : 900));
    }, 1000);
    return () => clearInterval(interval);
  }, [isCycleRunning]);

  const handleAddNewBatch = (newBatch: CleaningBatch) => {
    OperationsStore.addCleaningBatch(newBatch);
  };

  const handleSignOffRuncardPassivation = () => {
    OperationsStore.signOffCleaning(selectedRuncardId, "S. Raman (Chemical Passivation Lead)");
    setSignOffNotice(
      `Runcard ${selectedRuncardId} passivated per ASTM F86 and transitioned to Buffing & Polishing stage!`
    );
    setTimeout(() => setSignOffNotice(null), 6000);
  };

  const activeRuncard = runCards.find((r) => r.id === selectedRuncardId);
  const cleaningRecord = OperationsStore.getCleaning(selectedRuncardId);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Multi-Stage Ultrasonic Cleaning & Passivation
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              ASTM F86 Medical Passivation, Ultrasonic Alkaline Degreasing & DI Cascade Rinsing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => setIsNewBatchOpen(true)} className="gap-1.5 text-xs active:scale-[0.97]">
              <Plus className="h-3.5 w-3.5" /> Start New Cleaning Basket / Batch
            </Button>
          </div>
        </div>

        {/* Live Active Ultrasonic Submersion Banner */}
        {isCycleRunning && (
          <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 animate-pulse">
                <Droplets className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-foreground">Active Submersion: Tank 3 (ASTM F86 Citric Passivation)</span>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  40 kHz Ultrasonic Sweep active • Citric Acid 20.5% • Bath Temp: 55.2°C • Basket {selectedRuncardId}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right font-mono">
                <span className="text-[10px] text-muted-foreground block uppercase font-bold">Submersion Timer</span>
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                  {Math.floor(activeCycleTime / 60)}m {String(activeCycleTime % 60).padStart(2, "0")}s
                </span>
              </div>
              <Button
                variant="outline"
                size="xs"
                onClick={() => setIsCycleRunning(!isCycleRunning)}
                className="h-7 text-xs border-blue-500/30 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10"
              >
                {isCycleRunning ? "Pause Ultrasonic" : "Resume Submersion"}
              </Button>
            </div>
          </div>
        )}

        {/* Runcard Ultrasonic Station Execution Card */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3 border-b border-border">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Live Runcard Passivation Verification & Stage Sign-off
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">Select Active Runcard:</span>
                <select
                  value={selectedRuncardId}
                  onChange={(e) => setSelectedRuncardId(e.target.value)}
                  className="bg-muted/40 border border-border rounded-md px-2 py-1 text-xs font-mono font-medium text-foreground outline-none focus:ring-1 focus:ring-primary"
                >
                  {runCards.map((rc) => (
                    <option key={rc.id} value={rc.id}>
                      {rc.id} - {rc.productName} ({rc.currentStage.replace(/_/g, " ")})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-4 text-xs">
            {signOffNotice && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{signOffNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-3 rounded-xl border border-border/70 bg-muted/20 space-y-1">
                <span className="text-[11px] text-muted-foreground block">Active Stage in MES</span>
                <Badge variant="outline" className="text-xs font-mono capitalize">
                  {activeRuncard?.currentStage.replace(/_/g, " ") || "ultrasonic_cleaning"}
                </Badge>
              </div>
              <div className="p-3 rounded-xl border border-border/70 bg-muted/20 space-y-1">
                <span className="text-[11px] text-muted-foreground block">Bath Temperature</span>
                <span className="text-sm font-bold font-mono text-foreground">
                  {cleaningRecord.bathTempC}°C (Spec: 50–60°C)
                </span>
              </div>
              <div className="p-3 rounded-xl border border-border/70 bg-muted/20 space-y-1">
                <span className="text-[11px] text-muted-foreground block">Rinse Water Conductivity</span>
                <span className="text-sm font-bold font-mono text-emerald-600">
                  {cleaningRecord.rinseConductivityUs} µS/cm (&lt; 5.0 µS)
                </span>
              </div>
              <div className="p-3 rounded-xl border border-border/70 bg-muted/20 space-y-1">
                <span className="text-[11px] text-muted-foreground block">Passivation Status</span>
                <span className="text-sm font-bold text-foreground">
                  {cleaningRecord.signedOff ? "Certified Passivated" : "Awaiting Sign-off"}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/60">
              <div className="text-[11px] text-muted-foreground">
                Signing off permanently seals the ASTM F86 chemical report in the eDHR package and advances lot to Buffing & Polishing.
              </div>
              <Button
                size="sm"
                onClick={handleSignOffRuncardPassivation}
                className="gap-1.5 text-xs font-semibold active:scale-[0.97]"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {cleaningRecord.signedOff ? "Re-sign Ultrasonic Passivation" : "Sign-off Ultrasonic Passivation"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tank Stage Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Tank 1: Ultrasonic Degrease</CardDescription>
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span>Alkaline 5%</span>
                <Badge variant="success" className="text-[10px]">Active 50°C</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-muted-foreground space-y-1">
              <div>Frequency: <strong>40 kHz</strong></div>
              <div>Duration: <strong>15 minutes</strong></div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Tank 2: DI Water Cascade</CardDescription>
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span>DI Rinse 1 & 2</span>
                <Badge variant="success" className="text-[10px]">1.2 µS/cm</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-muted-foreground space-y-1">
              <div>Conductivity: <strong>&lt; 5.0 µS/cm (Valid)</strong></div>
              <div>Counter-current flow: <strong>Continuous</strong></div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Tank 3: ASTM F86 Passivation</CardDescription>
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span>Nitric / Citric Bath</span>
                <Badge variant="success" className="text-[10px]">55°C / 20% Conc</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-muted-foreground space-y-1">
              <div>Oxide film passivated</div>
              <div>Submersion: <strong>30 minutes</strong></div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Tank 4: HEPA Drying Chamber</CardDescription>
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span>Clean Air Dry</span>
                <Badge variant="outline" className="text-[10px]">ISO Class 7 Air</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-muted-foreground space-y-1">
              <div>Temperature: <strong>65°C</strong></div>
              <div>Zero moisture residual</div>
            </CardContent>
          </Card>
        </div>

        {/* Cleaning Batches Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Active & Completed Cleaning Batches</CardTitle>
            <CardDescription className="text-xs">
              Every surgical implant must be chemically passivated and ultrasonically cleaned before packaging.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Batch Code</TableHead>
                  <TableHead>Process Type</TableHead>
                  <TableHead>Associated Runcards</TableHead>
                  <TableHead>Bath Temp</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>DI Water Quality</TableHead>
                  <TableHead>Operator</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.map((batch) => (
                  <TableRow key={batch.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {batch.batchCode}
                    </TableCell>
                    <TableCell className="text-xs capitalize font-medium">
                      {batch.cleaningType.replace(/_/g, " ")}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      {batch.runcardIds.join(", ")}
                    </TableCell>
                    <TableCell className="text-xs">
                      {batch.bathTemperatureC}°C
                    </TableCell>
                    <TableCell className="text-xs">
                      {batch.submersionMinutes} mins
                    </TableCell>
                    <TableCell className="text-xs font-medium text-emerald-600">
                      {batch.waterConductivityMicroSiemens} µS/cm
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {batch.operatorName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success" className="text-[10px]">
                        {batch.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => setSelectedCertBatch(batch)}
                        className="gap-1 text-xs active:scale-[0.97]"
                      >
                        <Eye className="h-3 w-3" /> View Validation Cert
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* ASTM F86 Validation Certificate Modal */}
      {selectedCertBatch && (
        <PassivationCertModal
          batch={selectedCertBatch}
          isOpen={!!selectedCertBatch}
          onClose={() => setSelectedCertBatch(null)}
        />
      )}

      {/* New Cleaning Batch / Basket Modal */}
      {isNewBatchOpen && (
        <NewCleaningBatchModal
          isOpen={isNewBatchOpen}
          onClose={() => setIsNewBatchOpen(false)}
          onSubmit={handleAddNewBatch}
        />
      )}
    </MeshShell>
  );
}
