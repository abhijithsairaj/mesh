"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MeshStore } from "@/lib/mesh-store";
import { OperationsStore, DeburringRecord } from "@/lib/operations-store";
import { OperatorStore } from "@/lib/operator-store";
import { RunCard } from "@/types/mesh";
import {
  Scissors,
  CheckCircle2,
  Microscope,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function DeburringBenchPage() {
  const [runcards, setRuncards] = useState<RunCard[]>([]);
  const [selectedRuncardId, setSelectedRuncardId] = useState<string>("RC-2026-001");
  const [record, setRecord] = useState<DeburringRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const cards = MeshStore.getRunCards();
    setRuncards(cards);
    if (cards.length > 0 && !cards.some((c: any) => c.id === selectedRuncardId)) {
      setSelectedRuncardId(cards[0].id);
    }
  }, []);

  useEffect(() => {
    setRecord(OperationsStore.getDeburring(selectedRuncardId));
    const unsub = OperationsStore.subscribe(() => {
      setRecord(OperationsStore.getDeburring(selectedRuncardId));
    });
    return unsub;
  }, [selectedRuncardId]);

  const handleSignOff = () => {
    const activeOp = OperatorStore.getActiveOperator();
    const opName = activeOp?.name || "R. Selvam (Micro-Deburrer)";
    OperationsStore.signOffDeburring(selectedRuncardId, opName);
    setToastMessage(`Deburring for ${selectedRuncardId} signed off! Runcard advanced to Ultrasonic Passivation.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const currentRuncard = runcards.find((r) => r.id === selectedRuncardId);
  const isSigned = record?.signedOff ?? false;

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2">
              <Scissors className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Deburring Bench & Micro-Finishing
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Microscope Inspection (20x), Edge Radiusing, Support Removal & Particulate Elimination.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
              Station D-01: Active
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

        {/* Runcard Selector Bar */}
        <Card className="border-border bg-card shadow-2xs">
          <CardHeader className="py-3 px-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Select Work Order:
                </label>
                <select
                  value={selectedRuncardId}
                  onChange={(e) => setSelectedRuncardId(e.target.value)}
                  className="h-8 px-2.5 rounded-lg border border-border bg-background text-xs font-mono font-bold text-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {runcards.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.id} — {card.productName} ({card.currentStage})
                    </option>
                  ))}
                </select>
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    isSigned
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-semibold"
                      : "bg-amber-500/10 text-amber-600 border-amber-500/30 font-semibold"
                  }`}
                >
                  {isSigned ? "Stage Passed" : "In Deburring"}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-4">
                <span>Product: <strong>{currentRuncard?.productName || "Titanium Implant"}</strong></span>
                <span>Current Stage: <strong className="font-mono text-primary">{currentRuncard?.currentStage || "deburring"}</strong></span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Deburring Work Area */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border md:col-span-2 shadow-2xs">
            <CardHeader className="pb-3 border-b border-border">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Microscope className="h-4 w-4 text-primary" />
                  Active Job: {currentRuncard?.productName || "Titanium Mesh"} ({selectedRuncardId})
                </CardTitle>
                <Badge variant="outline" className="font-mono text-[10px]">Titanium Gr 23 ELI</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-xs">
              <div className="space-y-2">
                <div className="font-semibold text-[11px] uppercase text-muted-foreground">
                  Microscopic Finishing Inspection Criteria
                </div>
                <div className="space-y-2 p-3 bg-muted/40 rounded-xl border border-border/50">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary h-4 w-4" />
                    <span>Perimeter rim edge break: R0.3mm minimum radius verified under 20x microscope</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary h-4 w-4" />
                    <span>Lattice node junctions: Zero loose micro-sintered particles or burrs</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary h-4 w-4" />
                    <span>Countersunk screw holes: Internal threads cleared of machining feather edges</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary h-4 w-4" />
                    <span>Media clean: Part blown down with clean dry nitrogen (&gt; 4 bar)</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border/60">
                <span className="text-muted-foreground text-[11px]">
                  Sign-off Authority: <strong>{record?.signedOffBy || "R. Selvam (Certified Micro-Deburrer)"}</strong>
                  {record?.signedOffAt && <span className="ml-2 font-mono">({record.signedOffAt})</span>}
                </span>
                <Button
                  size="sm"
                  disabled={isSigned}
                  onClick={handleSignOff}
                  className={`gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97] ${
                    isSigned ? "bg-emerald-600 text-white" : ""
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isSigned ? "Passed to Ultrasonic Cleaning" : "Sign-off & Pass to Cleaning Bath"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-2xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Media & Tools in Use</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="p-2.5 bg-muted/40 rounded-xl border border-border/50">
                <span className="font-semibold block text-foreground">Ceramic Fiber Stones #1200</span>
                <span className="text-[10px] text-muted-foreground">For delicate lattice smoothing and blend</span>
              </div>
              <div className="p-2.5 bg-muted/40 rounded-xl border border-border/50">
                <span className="font-semibold block text-foreground">Micro Diamond Ball Burrs (Dia 0.8mm)</span>
                <span className="text-[10px] text-muted-foreground">For surgical screw pocket contour blend</span>
              </div>
              <div className="p-2.5 bg-muted/40 rounded-xl border border-border/50">
                <span className="font-semibold block text-foreground">Olympus SZ61 Stereo Zoom Microscope</span>
                <span className="text-[10px] text-emerald-600 font-semibold">Magnification: 20x-45x Calibrated</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MeshShell>
  );
}
