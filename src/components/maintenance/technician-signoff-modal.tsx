"use client";

import { useState } from "react";
import { MaintenanceTask } from "@/types/mesh";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, CheckCircle2, ShieldCheck, KeyRound } from "lucide-react";

interface TechnicianSignoffModalProps {
  isOpen: boolean;
  task: MaintenanceTask | null;
  onClose: () => void;
  onSignOff: (taskId: string, pin: string, calibrationReading: string, notes: string) => void;
}

export function TechnicianSignoffModal({
  isOpen,
  task,
  onClose,
  onSignOff,
}: TechnicianSignoffModalProps) {
  const [pin, setPin] = useState("");
  const [calibrationReading, setCalibrationReading] = useState("0.002 mm (Within Tolerance)");
  const [remarks, setRemarks] = useState("Serviced per ISO 13485 Cl. 6.3. All parameters verified.");
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !task) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin || pin.length < 4) {
      setError("Please enter your 4-digit Technician PIN (e.g. 1234)");
      return;
    }

    onSignOff(task.id, pin, calibrationReading, remarks);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-card p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Technician Electronic Sign-Off</h3>
              <p className="text-[11px] text-muted-foreground">ISO 13485 / 21 CFR Part 11 Electronic Signature</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Task Summary Card */}
        <div className="p-3 rounded-xl bg-muted/40 border border-border/60 text-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-primary">{task.machineCode}</span>
            <span className="text-[10px] text-muted-foreground">Freq: {task.frequencyDays}d</span>
          </div>
          <div className="font-semibold text-foreground">{task.taskName}</div>
          <div className="text-[11px] text-muted-foreground">{task.notes}</div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Calibration Value / Spindle Runout</label>
            <Input
              value={calibrationReading}
              onChange={(e) => setCalibrationReading(e.target.value)}
              placeholder="e.g. Runout: 0.002mm TIR / Filter Delta P: 1.2 bar"
              className="text-xs h-8 font-mono"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Technician Service Remarks</label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full p-2 rounded-lg border border-border/80 bg-background text-xs resize-none"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-foreground flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-primary" />
              <span>Technician Verification PIN (21 CFR Part 11)</span>
            </label>
            <Input
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError(null);
              }}
              placeholder="Enter PIN (e.g. 1234)"
              className="text-xs h-8 font-mono tracking-widest text-center"
              required
            />
            {error && <p className="text-[11px] text-rose-500 font-medium">{error}</p>}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/70">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="text-xs h-8 font-semibold bg-emerald-600 hover:bg-emerald-700 text-white active:scale-[0.97] gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> Sign & Complete
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
