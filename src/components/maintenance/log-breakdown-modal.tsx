"use client";

import { useState } from "react";
import { initialMachines } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, AlertOctagon, Flame } from "lucide-react";

interface LogBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogBreakdown: (data: {
    machineCode: string;
    incidentType: string;
    severity: "critical" | "major" | "minor";
    reportedBy: string;
    symptomDescription: string;
    isLineHalted: boolean;
  }) => void;
}

export function LogBreakdownModal({ isOpen, onClose, onLogBreakdown }: LogBreakdownModalProps) {
  const [machineCode, setMachineCode] = useState(initialMachines[0]?.code || "SWISS-01");
  const [incidentType, setIncidentType] = useState("Spindle Vibration / Chilling Fault");
  const [severity, setSeverity] = useState<"critical" | "major" | "minor">("critical");
  const [reportedBy, setReportedBy] = useState("Rajesh Varma (Lead Machinist)");
  const [symptomDescription, setSymptomDescription] = useState("");
  const [isLineHalted, setIsLineHalted] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomDescription.trim()) return;

    onLogBreakdown({
      machineCode,
      incidentType,
      severity,
      reportedBy,
      symptomDescription: symptomDescription.trim(),
      isLineHalted,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-destructive/40 bg-card p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center">
              <AlertOctagon className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Log Machine Breakdown (CM)</h3>
              <p className="text-[11px] text-muted-foreground">Emergency stoppage ticket & immediate maintenance dispatch</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Affected Machine</label>
              <select
                value={machineCode}
                onChange={(e) => setMachineCode(e.target.value)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
              >
                {initialMachines.map((m) => (
                  <option key={m.id} value={m.code}>
                    {m.code} - {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Severity Level</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as any)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="critical">🔴 Critical (Spindle Stoppage)</option>
                <option value="major">🟠 Major (Performance Degraded)</option>
                <option value="minor">🟡 Minor (Warning Indicator)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Failure Symptom / Alarm Code</label>
            <Input
              value={incidentType}
              onChange={(e) => setIncidentType(e.target.value)}
              placeholder="e.g. Alarm 2041: Spindle Lubrication Pressure Low"
              className="text-xs h-8"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Detailed Breakdown Description</label>
            <textarea
              rows={3}
              value={symptomDescription}
              onChange={(e) => setSymptomDescription(e.target.value)}
              placeholder="Describe what occurred (noise, vibration, smoke, error code on Fanuc/Heidenhain CNC screen)..."
              className="w-full p-2 rounded-lg border border-border/80 bg-background text-xs resize-none"
              required
            />
          </div>

          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="font-semibold text-rose-600 text-xs flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5" />
                <span>Halt Production Cycle</span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                Sets machine to Lockout/Tagout (LOTO) status on shopfloor kiosk.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isLineHalted}
              onChange={(e) => setIsLineHalted(e.target.checked)}
              className="rounded text-rose-600 h-4 w-4"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/70">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
              Cancel
            </Button>
            <Button type="submit" variant="destructive" size="sm" className="text-xs h-8 font-semibold active:scale-[0.97]">
              Dispatch Breakdown Alert
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
