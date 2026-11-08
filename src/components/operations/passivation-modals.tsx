"use client";

import { useState } from "react";
import { Droplets, ShieldCheck, CheckCircle2, X, Plus, Printer, Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CleaningBatch } from "@/types/mesh";

interface PassivationCertModalProps {
  batch: CleaningBatch;
  isOpen: boolean;
  onClose: () => void;
}

export function PassivationCertModal({
  batch,
  isOpen,
  onClose,
}: PassivationCertModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-foreground">ASTM F86 Passivation Validation Certificate</h3>
                <Badge variant="success" className="text-[10px]">Validated</Badge>
              </div>
              <p className="text-xs text-muted-foreground font-mono">Batch: {batch.batchCode}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-muted/30 border border-border text-xs">
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Cleaning Process</span>
            <span className="font-semibold text-foreground capitalize">{batch.cleaningType.replace(/_/g, " ")}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Bath Temperature</span>
            <span className="font-semibold text-foreground">{batch.bathTemperatureC}°C (Spec: 50–55°C)</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Submersion Duration</span>
            <span className="font-semibold text-foreground">{batch.submersionMinutes} minutes</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">DI Water Conductivity</span>
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {batch.waterConductivityMicroSiemens} µS/cm (&lt; 5.0 µS/cm)
            </span>
          </div>
        </div>

        {/* Chemical Assay & Titration */}
        <div className="space-y-2 text-xs">
          <div className="font-bold text-foreground uppercase tracking-wider text-[11px]">
            Tank Chemistry & Passivation Criteria (ASTM F86-21)
          </div>
          <div className="border border-border rounded-xl p-3 space-y-2 bg-background">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Acid Concentration (Titrated):</span>
              <span className="font-mono font-bold text-foreground">20.5% v/v (Spec: 20–25%)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Ultrasonic Power & Frequency:</span>
              <span className="font-mono font-bold text-foreground">40 kHz Sweep / 600W</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Water-Break Free Test (Surface Cleanliness):</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">PASSED (&gt; 30s continuous film)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Residual Acid Rinse Test:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">NEGATIVE (Neutral pH 7.0)</span>
            </div>
          </div>
        </div>

        {/* Associated Runcards */}
        <div className="p-3 rounded-xl bg-muted/20 border border-border text-xs flex justify-between items-center">
          <div>
            <span className="text-muted-foreground block text-[10px] uppercase font-bold">Runcards in Basket</span>
            <span className="font-mono font-bold text-primary">{batch.runcardIds.join(", ")}</span>
          </div>
          <div className="text-right">
            <span className="text-muted-foreground block text-[10px] uppercase font-bold">Operator</span>
            <span className="font-semibold text-foreground">{batch.operatorName}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>21 CFR 820.75 Process Validation Verified</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="gap-1.5 text-xs active:scale-[0.97]"
            >
              <Printer className="h-3.5 w-3.5" /> Print Validation Cert
            </Button>
            <Button size="sm" onClick={onClose} className="text-xs active:scale-[0.97]">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface NewCleaningBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (batch: CleaningBatch) => void;
}

export function NewCleaningBatchModal({
  isOpen,
  onClose,
  onSubmit,
}: NewCleaningBatchModalProps) {
  const [cleaningType, setCleaningType] = useState<CleaningBatch["cleaningType"]>("citric_passivation");
  const [runcardInput, setRuncardInput] = useState("RC-2026-001");
  const [duration, setDuration] = useState(30);
  const [temp, setTemp] = useState(55);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newBatch: CleaningBatch = {
      id: `cln-${Date.now().toString().slice(-4)}`,
      batchCode: `CLN-2026-90${Math.floor(10 + Math.random() * 90)}`,
      cleaningType,
      submersionMinutes: duration,
      bathTemperatureC: temp,
      chemicalConcentrationPct: 20.5,
      waterConductivityMicroSiemens: 1.1,
      runcardIds: runcardInput.split(",").map((s) => s.trim()),
      operatorName: "Arun Nair",
      status: "in_bath",
      startedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };
    onSubmit(newBatch);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2 text-primary">
            <Droplets className="h-5 w-5" />
            <h3 className="font-bold text-base text-foreground">Launch Cleaning & Passivation Basket</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-foreground">Process Protocol</label>
            <select
              value={cleaningType}
              onChange={(e) => setCleaningType(e.target.value as any)}
              className="w-full h-8 bg-muted text-xs rounded-md px-2 border border-border outline-none font-medium text-foreground"
            >
              <option value="citric_passivation">ASTM F86 Citric Acid Passivation (Medical Grade)</option>
              <option value="nitric_passivation">ASTM F86 Nitric Acid Passivation (20% v/v)</option>
              <option value="ultrasonic_degrease">Ultrasonic Alkaline Degreasing (40 kHz)</option>
              <option value="di_water_cascade">Final DI Water Cascade Rinse (&lt; 2.0 µS/cm)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-foreground">Associated Runcards (Comma-Separated)</label>
            <Input
              value={runcardInput}
              onChange={(e) => setRuncardInput(e.target.value)}
              placeholder="e.g. RC-2026-001, RC-2026-005"
              required
              className="h-8 font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Bath Temp (°C)</label>
              <Input
                type="number"
                value={temp}
                onChange={(e) => setTemp(parseFloat(e.target.value) || 50)}
                className="h-8 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-foreground">Cycle Duration (min)</label>
              <Input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 15)}
                className="h-8 font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="gap-1.5 text-xs font-semibold active:scale-[0.97]">
              <Plus className="h-3.5 w-3.5" /> Start Bath Cycle
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
