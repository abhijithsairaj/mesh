"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialLaserMarkingLogs } from "@/lib/mock-data";
import { LaserMarkingLog, RunCard } from "@/types/mesh";
import { MeshStore } from "@/lib/mesh-store";
import { OperationsStore, LaserMarkingRecord } from "@/lib/operations-store";
import { OperatorStore } from "@/lib/operator-store";
import { useCompanyProfile } from "@/lib/company-profile-store";
import {
  QrCode,
  Zap,
  CheckCircle2,
  Scan,
  Play,
  RotateCcw,
  ShieldCheck,
  Cpu,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function LaserMarkingPage() {
  const companyProfile = useCompanyProfile();
  const [runcards, setRuncards] = useState<RunCard[]>([]);
  const [logs, setLogs] = useState<LaserMarkingLog[]>(initialLaserMarkingLogs);
  const [selectedRuncard, setSelectedRuncard] = useState("RC-2026-003");
  const [laserPower, setLaserPower] = useState(65);
  const [frequency, setFrequency] = useState(35);
  const [isMarking, setIsMarking] = useState(false);
  const [lastMarkedSerial, setLastMarkedSerial] = useState("DRP05-001");
  const [record, setRecord] = useState<LaserMarkingRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const cards = MeshStore.getRunCards();
    setRuncards(cards);
    if (cards.length > 0 && !cards.some((c: any) => c.id === selectedRuncard)) {
      setSelectedRuncard(cards[0].id);
    }
  }, []);

  useEffect(() => {
    setRecord(OperationsStore.getLaserMarking(selectedRuncard));
    const unsub = OperationsStore.subscribe(() => {
      setRecord(OperationsStore.getLaserMarking(selectedRuncard));
    });
    return unsub;
  }, [selectedRuncard]);

  const handleExecuteLaser = () => {
    setIsMarking(true);
    setTimeout(() => {
      const activeOp = OperatorStore.getActiveOperator();
      const nextSerialNum = "DRP05-00" + (logs.length + 1);
      const newLog: LaserMarkingLog = {
        id: "lm-" + (logs.length + 1),
        runcardId: selectedRuncard,
        udiCode: `(01)0${companyProfile.gs1Prefix}1287(17)311026(10)LOT-TI-26-881(21)${nextSerialNum}`,
        lotNumber: "LOT-TI-26-881",
        serialNumber: nextSerialNum,
        laserPowerPct: laserPower,
        laserFrequencyKhz: frequency,
        markDepthMicrons: 12,
        verificationGrade: "A",
        operatorName: activeOp?.name || "Sneha Patel",
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      };
      setLogs((prev) => [newLog, ...prev]);
      setLastMarkedSerial(nextSerialNum);
      setIsMarking(false);
      setToastMessage(`Laser annealing verified for Serial ${nextSerialNum} (ISO 15415 Grade A).`);
      setTimeout(() => setToastMessage(null), 3500);
    }, 1000);
  };

  const handleTransferToCleanroom = () => {
    const activeOp = OperatorStore.getActiveOperator();
    const opName = activeOp?.name || "Sneha Patel (UDI Technician)";
    OperationsStore.signOffLaserMarking(selectedRuncard, opName);
    setToastMessage(`UDI verification completed for ${selectedRuncard}! Transferred to ISO Class 7 Cleanroom.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const currentRuncard = runcards.find((r) => r.id === selectedRuncard);
  const isSigned = record?.signedOff ?? false;

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Fiber Laser Marking & UDI Direct-Part Marking
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              GS1 2D DataMatrix Laser Annealing on Titanium & PEEK. ISO 15415 Barcode Verification.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
              Keyence MD-F3100 Fiber Laser: ONLINE
            </Badge>
          </div>
        </div>

        {/* Feedback Alert */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-xs text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70">
              ✕
            </button>
          </div>
        )}

        {/* Laser Console Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Laser Control Panel */}
          <Card className="border-border bg-card shadow-2xs">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Zap className="h-4 w-4 text-cyan-500" />
                Laser Controller & Annealing Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Active Runcard / Batch
                </label>
                <select
                  value={selectedRuncard}
                  onChange={(e) => setSelectedRuncard(e.target.value)}
                  className="w-full bg-muted border border-border rounded-lg p-2 font-mono text-xs text-foreground outline-none"
                >
                  {runcards.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.id}: {card.productName} ({card.currentStage})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Laser Power ({laserPower}%)
                  </label>
                  <input
                    type="range"
                    min="30"
                    max="90"
                    value={laserPower}
                    onChange={(e) => setLaserPower(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Pulse Frequency ({frequency} kHz)
                  </label>
                  <input
                    type="range"
                    min="20"
                    max="60"
                    value={frequency}
                    onChange={(e) => setFrequency(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="p-3 bg-muted/40 rounded-xl space-y-1.5 text-[11px] border border-border/50">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Marking Mechanism:</span>
                  <span className="font-semibold text-foreground">Sub-surface Thermal Anneal</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Target Depth:</span>
                  <span className="font-semibold text-foreground">10 – 14 µm (No micro-cracks)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Biocompatibility:</span>
                  <span className="font-semibold text-emerald-600">Corrosion Resistant</span>
                </div>
              </div>

              <Button
                className="w-full gap-2 text-xs h-9 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold shadow-xs active:scale-[0.97]"
                disabled={isMarking}
                onClick={handleExecuteLaser}
              >
                <Zap className="h-4 w-4" />
                {isMarking ? "Laser Annealing in Progress..." : "Trigger Laser Marking Cycle"}
              </Button>
            </CardContent>
          </Card>

          {/* Real-time UDI Barcode Simulation */}
          <Card className="lg:col-span-2 border-border flex flex-col justify-between shadow-2xs">
            <CardHeader className="pb-3 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Scan className="h-4 w-4 text-emerald-600" />
                    UDI Optical Scanner Verification
                  </CardTitle>
                  <CardDescription className="text-xs">
                    In-line camera grading per ISO/IEC 15415 & 16022
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-mono bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                  Grade A (4.0/4.0) Verified
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="pt-4 flex flex-col md:flex-row items-center gap-6">
              {/* Simulated GS1 DataMatrix Pattern */}
              <div className="w-36 h-36 bg-slate-900 rounded-2xl p-3 flex flex-col items-center justify-center border-2 border-cyan-400/30 shadow-lg shrink-0">
                <div className="w-28 h-28 grid grid-cols-6 gap-1 p-1 bg-black rounded-lg">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div
                      key={i}
                      className={`rounded-[1px] ${
                        i % 2 === 0 || i % 5 === 0 || i < 6 || i % 6 === 0
                          ? "bg-cyan-400"
                          : "bg-transparent"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 flex-1 text-xs w-full">
                <div className="font-mono text-[11px] p-2.5 bg-muted/60 rounded-xl border border-border">
                  <div className="text-muted-foreground text-[10px] uppercase font-bold">Encoded GS1 Payload</div>
                  <div className="font-semibold text-primary mt-0.5 break-all">
                    (01)0{companyProfile.gs1Prefix}1287(17)311026(10)LOT-TI-26-881(21){lastMarkedSerial}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 bg-muted/30 rounded-lg border border-border">
                    <div className="text-muted-foreground text-[10px]">Symbol Contrast</div>
                    <div className="font-bold text-emerald-600 font-mono">92% (Pass)</div>
                  </div>
                  <div className="p-2 bg-muted/30 rounded-lg border border-border">
                    <div className="text-muted-foreground text-[10px]">Modulation Grade</div>
                    <div className="font-bold text-emerald-600">Grade A</div>
                  </div>
                  <div className="p-2 bg-muted/30 rounded-lg border border-border">
                    <div className="text-muted-foreground text-[10px]">Axial Non-Uniformity</div>
                    <div className="font-bold text-emerald-600 font-mono">0.03 (Pass)</div>
                  </div>
                  <div className="p-2 bg-muted/30 rounded-lg border border-border">
                    <div className="text-muted-foreground text-[10px]">Print Growth Error</div>
                    <div className="font-bold text-emerald-600 font-mono">0.01 mm</div>
                  </div>
                </div>
              </div>
            </CardContent>

            <div className="p-3 border-t border-border bg-muted/20 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-muted-foreground text-[11px]">
                Active Batch: <strong className="text-foreground">{currentRuncard?.productName || selectedRuncard}</strong>
                {record?.signedOffAt && <span className="ml-2 font-mono">({record.signedOffAt})</span>}
              </span>
              <Button
                size="sm"
                disabled={isSigned}
                onClick={handleTransferToCleanroom}
                className={`gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97] ${
                  isSigned ? "bg-emerald-600 text-white" : ""
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isSigned ? "Passed to Cleanroom Packing" : "Verify UDI & Transfer to Cleanroom"}
              </Button>
            </div>
          </Card>
        </div>

        {/* Laser Log History */}
        <Card className="shadow-2xs">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-base">Laser Marking Station Log</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Serial No</TableHead>
                  <TableHead>Runcard</TableHead>
                  <TableHead>Lot Number</TableHead>
                  <TableHead>Encoded UDI String</TableHead>
                  <TableHead>Laser Power</TableHead>
                  <TableHead>Verification Grade</TableHead>
                  <TableHead>Marked At</TableHead>
                  <TableHead>Operator</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {log.serialNumber}
                    </TableCell>
                    <TableCell className="text-xs font-mono">{log.runcardId}</TableCell>
                    <TableCell className="text-xs font-mono">{log.lotNumber}</TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground max-w-xs truncate">
                      {log.udiCode}
                    </TableCell>
                    <TableCell className="text-xs">{log.laserPowerPct}% / {log.laserFrequencyKhz} kHz</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                        Grade {log.verificationGrade}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{log.timestamp}</TableCell>
                    <TableCell className="text-xs">{log.operatorName}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MeshShell>
  );
}
