"use client";

import { useState } from "react";
import { Droplets, Check, X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MeshStore } from "@/lib/mesh-store";

interface CoolantBrixModalProps {
  machineId: string;
  machineCode: string;
  machineName: string;
  currentBrix?: number;
  isOpen: boolean;
  onClose: () => void;
}

export function CoolantBrixModal({
  machineId,
  machineCode,
  machineName,
  currentBrix = 8.5,
  isOpen,
  onClose,
}: CoolantBrixModalProps) {
  const [brix, setBrix] = useState<number>(currentBrix);
  const [operatorInitials, setOperatorInitials] = useState("A.N.");
  const [waterAddedLiters, setWaterAddedLiters] = useState(0);
  const [concentrateAddedLiters, setConcentrateAddedLiters] = useState(0);

  if (!isOpen) return null;

  // Medical machining standard for Ti-6Al-4V ELI: 8.0% - 10.0% Brix
  const isOutOfTolerance = brix < 7.5 || brix > 11.0;
  const isOptimal = brix >= 8.5 && brix <= 9.5;

  const handleSave = () => {
    MeshStore.updateMachineTelemetry(machineId, { coolantBrix: Number(brix.toFixed(1)) });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2 text-blue-500">
            <Droplets className="h-5 w-5" />
            <div>
              <h3 className="font-bold text-base text-foreground">Log Coolant Refractometer Brix</h3>
              <p className="text-xs text-muted-foreground">{machineCode} • {machineName}</p>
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

        <div className="space-y-4 text-xs">
          {/* Target specification band */}
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-foreground space-y-1">
            <div className="flex justify-between items-center font-semibold">
              <span>Target Concentration (ASTM F136 Ti Machining):</span>
              <span className="font-mono text-blue-600 dark:text-blue-400">8.0% - 10.0% Brix</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Blaser Swisslube Blasocut 2000 Universal / Vasco 7000 vegetable-ester emulsion.
            </p>
          </div>

          {/* Brix Stepper & Input */}
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">Optical Refractometer Reading (%)</label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 w-12 font-mono text-base font-bold active:scale-[0.95]"
                onClick={() => setBrix((prev) => Math.max(0, Number((prev - 0.5).toFixed(1))))}
              >
                -0.5
              </Button>
              <div className="relative flex-1">
                <Input
                  type="number"
                  step="0.1"
                  value={brix}
                  onChange={(e) => setBrix(parseFloat(e.target.value) || 0)}
                  className={`h-10 text-center font-mono text-xl font-black ${
                    isOutOfTolerance
                      ? "text-destructive border-destructive"
                      : isOptimal
                      ? "text-emerald-600 dark:text-emerald-400 border-emerald-500/50"
                      : "text-foreground"
                  }`}
                />
                <span className="absolute right-3 top-2.5 font-mono text-xs text-muted-foreground">% Brix</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 w-12 font-mono text-base font-bold active:scale-[0.95]"
                onClick={() => setBrix((prev) => Number((prev + 0.5).toFixed(1)))}
              >
                +0.5
              </Button>
            </div>
            {isOutOfTolerance && (
              <p className="text-[11px] text-destructive flex items-center gap-1 font-semibold">
                <AlertTriangle className="h-3.5 w-3.5" /> Out of tolerance! Top-up water or coolant concentrate.
              </p>
            )}
          </div>

          {/* Sump Top-Up Additions */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-muted-foreground">DI Water Added (L)</label>
              <Input
                type="number"
                min="0"
                value={waterAddedLiters}
                onChange={(e) => setWaterAddedLiters(parseFloat(e.target.value) || 0)}
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-muted-foreground">Concentrate Added (L)</label>
              <Input
                type="number"
                min="0"
                value={concentrateAddedLiters}
                onChange={(e) => setConcentrateAddedLiters(parseFloat(e.target.value) || 0)}
                className="h-8 text-xs font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-foreground">Operator Initials</label>
            <Input
              value={operatorInitials}
              onChange={(e) => setOperatorInitials(e.target.value)}
              className="h-8 text-xs uppercase font-mono"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
          <Button variant="ghost" size="sm" onClick={onClose} className="text-xs">
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} className="gap-1.5 text-xs font-semibold active:scale-[0.97]">
            <Check className="h-3.5 w-3.5" /> Confirm & Log Reading
          </Button>
        </div>
      </div>
    </div>
  );
}
