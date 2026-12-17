"use client";

import { useState } from "react";
import { X, Wind, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OperatorStore } from "@/lib/operator-store";
import { CleanroomLog } from "@/lib/operations-store";

interface LogCleanroomReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (log: Omit<CleanroomLog, "id" | "timestamp" | "excursion">) => void;
}

export function LogCleanroomReadingModal({
  isOpen,
  onClose,
  onSubmit,
}: LogCleanroomReadingModalProps) {
  const [particles05um, setParticles05um] = useState(86400);
  const [particles50um, setParticles50um] = useState(620);
  const [tempC, setTempC] = useState(21.1);
  const [rhPercent, setRhPercent] = useState(46.5);
  const [pressurePa, setPressurePa] = useState(19.2);
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const isExcursion = particles05um > 352000 || particles50um > 2930 || pressurePa < 15;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const activeOp = OperatorStore.getActiveOperator();
    onSubmit({
      particles05um: Number(particles05um),
      particles50um: Number(particles50um),
      tempC: Number(tempC),
      rhPercent: Number(rhPercent),
      pressurePa: Number(pressurePa),
      loggedBy: activeOp?.name || "Cleanroom QA Lead",
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/80">
          <div className="flex items-center gap-2 text-primary">
            <Wind className="h-5 w-5" />
            <h3 className="text-base font-bold text-foreground">Log Environmental Reading</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm font-bold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Record calibrated airborne particulate counts and HVAC ambient parameters for ISO 14644-1 / ISO Class 7 compliance.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                0.5 µm Particulates (/m³)
              </label>
              <Input
                type="number"
                value={particles05um}
                onChange={(e) => setParticles05um(Number(e.target.value))}
                className="h-8 font-mono text-xs"
                required
              />
              <span className="text-[9px] text-muted-foreground">Limit: &lt; 352,000 / m³</span>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                5.0 µm Particulates (/m³)
              </label>
              <Input
                type="number"
                value={particles50um}
                onChange={(e) => setParticles50um(Number(e.target.value))}
                className="h-8 font-mono text-xs"
                required
              />
              <span className="text-[9px] text-muted-foreground">Limit: &lt; 2,930 / m³</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Temp (°C)
              </label>
              <Input
                type="number"
                step="0.1"
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className="h-8 font-mono text-xs"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                RH (%)
              </label>
              <Input
                type="number"
                step="0.1"
                value={rhPercent}
                onChange={(e) => setRhPercent(Number(e.target.value))}
                className="h-8 font-mono text-xs"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                ΔP (Pa)
              </label>
              <Input
                type="number"
                step="0.1"
                value={pressurePa}
                onChange={(e) => setPressurePa(Number(e.target.value))}
                className="h-8 font-mono text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Inspection Notes / Shift Observation
            </label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. HEPA terminal velocity 0.45 m/s verified"
              className="h-8 text-xs"
            />
          </div>

          {isExcursion && (
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 text-[11px] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Warning: Entered values exceed ISO Class 7 environmental specification limits!</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" className="text-xs font-semibold shadow-xs">
              Commit Reading to DHR
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
