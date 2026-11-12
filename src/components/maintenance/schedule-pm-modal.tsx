"use client";

import { useState } from "react";
import { initialMachines } from "@/lib/mock-data";
import { initialOperators } from "@/lib/terminal-mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Wrench, Calendar } from "lucide-react";

interface SchedulePMModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSchedule: (data: {
    machineCode: string;
    taskName: string;
    frequencyDays: number;
    technician: string;
    notes: string;
  }) => void;
}

export function SchedulePMModal({ isOpen, onClose, onSchedule }: SchedulePMModalProps) {
  const [machineCode, setMachineCode] = useState(initialMachines[0]?.code || "SWISS-01");
  const [taskName, setTaskName] = useState("");
  const [frequencyDays, setFrequencyDays] = useState(30);
  const [technician, setTechnician] = useState("Vikram Mehta (Lead Technician)");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return;

    onSchedule({
      machineCode,
      taskName: taskName.trim(),
      frequencyDays: Number(frequencyDays) || 30,
      technician,
      notes: notes || "Standard ISO 13485 preventative maintenance routine.",
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-border/80 bg-card p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Schedule PM Routine</h3>
              <p className="text-[11px] text-muted-foreground">Preventative maintenance calibration & servicing cycle</p>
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
              <label className="font-semibold text-muted-foreground">Target Machine</label>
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
              <label className="font-semibold text-muted-foreground">Frequency (Days)</label>
              <Input
                type="number"
                value={frequencyDays}
                onChange={(e) => setFrequencyDays(Number(e.target.value))}
                className="text-xs h-8 font-mono"
                min={1}
                max={365}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Routine Task Name</label>
            <Input
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="e.g. Spindle Collet Taper Runout & Guideway Lube"
              className="text-xs h-8"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Assigned Maintenance Tech</label>
            <select
              value={technician}
              onChange={(e) => setTechnician(e.target.value)}
              className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
            >
              <option value="Vikram Mehta (Lead Technician)">Vikram Mehta (Lead Technician)</option>
              <option value="Rajesh Varma (Machinist Level 3)">Rajesh Varma (Machinist Level 3)</option>
              <option value="Star Micronics Service Tech">Star Micronics Service Tech (OEM)</option>
              <option value="Internal Facility Maintenance">Internal Facility Maintenance</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Servicing Specifications & Criteria</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Check Mobil Vactra No. 2 oil level, inspect filter delta P..."
              className="w-full p-2 rounded-lg border border-border/80 bg-background text-xs resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/70">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs h-8">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="text-xs h-8 font-semibold active:scale-[0.97]">
              Schedule Routine
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
