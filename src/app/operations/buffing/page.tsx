"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MeshStore } from "@/lib/mesh-store";
import { OperationsStore, BuffingRecord } from "@/lib/operations-store";
import { OperatorStore } from "@/lib/operator-store";
import { RunCard } from "@/types/mesh";
import {
  Sparkles,
  CheckCircle2,
  Gauge,
  Layers,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

export default function BuffingFinishingPage() {
  const [runcards, setRuncards] = useState<RunCard[]>([]);
  const [selectedRuncardId, setSelectedRuncardId] = useState<string>("RC-2026-003");
  const [record, setRecord] = useState<BuffingRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const cards = MeshStore.getRunCards();
    setRuncards(cards);
    if (cards.length > 0 && !cards.some((c: any) => c.id === selectedRuncardId)) {
      setSelectedRuncardId(cards[0].id);
    }
  }, []);

  useEffect(() => {
    setRecord(OperationsStore.getBuffing(selectedRuncardId));
    const unsub = OperationsStore.subscribe(() => {
      setRecord(OperationsStore.getBuffing(selectedRuncardId));
    });
    return unsub;
  }, [selectedRuncardId]);

  const handleSignOff = () => {
    const activeOp = OperatorStore.getActiveOperator();
    const opName = activeOp?.name || "T. Ramesh (Finishing Lead)";
    OperationsStore.signOffBuffing(selectedRuncardId, opName);
    setToastMessage(`Surface buffing & anodizing for ${selectedRuncardId} approved! Advanced to Laser Marking & UDI.`);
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
              <Sparkles className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Buffing, Polishing & Surface Treatment
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Mirror Polishing, Surface Roughness (Ra) Profilometry, Glass Bead Blasting & Type II Titanium Anodizing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 text-xs bg-primary/10 text-primary border-primary/30">
              Mitutoyo Surftest SJ-210 Calibrated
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
                  {isSigned ? "Stage Passed" : "In Surface Finishing"}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-4">
                <span>Product: <strong>{currentRuncard?.productName || "Distal Radius Plate Ti"}</strong></span>
                <span>Current Stage: <strong className="font-mono text-primary">{currentRuncard?.currentStage || "buffing_polishing"}</strong></span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Surface Station Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border md:col-span-2 shadow-2xs">
            <CardHeader className="pb-3 border-b border-border">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-primary" />
                  Active Job: {currentRuncard?.productName || "Distal Radius Plate Ti"} ({selectedRuncardId})
                </CardTitle>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs font-mono">
                  Ra: {record?.mirrorFinishRa || 0.18} µm (PASS &lt; 0.4 µm)
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-3 gap-3 p-3 bg-muted/40 rounded-xl border border-border/50">
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Surface Spec</span>
                  <span className="font-semibold text-foreground">Semi-Gloss Satin + Blue Anodize</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Measured Ra</span>
                  <span className="font-bold text-emerald-600 font-mono">{record?.mirrorFinishRa || 0.18} µm (PASS)</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-bold">Anodize Voltage</span>
                  <span className="font-semibold text-foreground">24.5 V (Type II Blue)</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-semibold text-[11px] uppercase text-muted-foreground">
                  Finishing Inspection Gate
                </div>
                <div className="space-y-2 p-3 bg-muted/40 rounded-xl border border-border/50">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary h-4 w-4" />
                    <span>Uniform blue anodized passive layer without clouding or streaks</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary h-4 w-4" />
                    <span>Zero buffing compound or grease residue on screw countersinks</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="rounded text-primary h-4 w-4" />
                    <span>Plate thickness verified post-polishing within drawing tolerance (±0.02mm)</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border/60">
                <span className="text-muted-foreground text-[11px]">
                  Finishing Authority: <strong>{record?.signedOffBy || "T. Ramesh (Finishing Lead)"}</strong>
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
                  {isSigned ? "Passed to Laser Marking & UDI" : "Sign-off & Send to Laser Marking"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-2xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Anodizing Color Matrix</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="p-2.5 bg-muted/40 rounded-xl border border-border/50 flex justify-between items-center">
                <span className="text-amber-500 font-semibold">Gold / Yellow (18V)</span>
                <span className="text-muted-foreground">Dia 2.7mm Screws</span>
              </div>
              <div className="p-2.5 bg-primary/10 rounded-xl border border-primary/30 flex justify-between items-center font-bold text-primary">
                <span>Blue (24.5V)</span>
                <span>Dia 3.5mm Plates/Screws</span>
              </div>
              <div className="p-2.5 bg-muted/40 rounded-xl border border-border/50 flex justify-between items-center">
                <span className="text-purple-500 font-semibold">Magenta / Violet (32V)</span>
                <span className="text-muted-foreground">Dia 4.5mm Screws</span>
              </div>
              <div className="p-2.5 bg-muted/40 rounded-xl border border-border/50 flex justify-between items-center">
                <span className="text-emerald-500 font-semibold">Green (40V)</span>
                <span className="text-muted-foreground">Dia 5.0mm Cancellous</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MeshShell>
  );
}
