"use client";

import { useState } from "react";
import { Machine } from "@/types/mesh";
import { MachineFault } from "@/types/mesh-terminal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, CheckCircle2, ShieldAlert } from "lucide-react";

interface KioskFaultModalProps {
  isOpen: boolean;
  machines: Machine[];
  onClose: () => void;
  onSubmitFault: (
    machineId: string,
    category: MachineFault["category"],
    severity: MachineFault["severity"],
    note: string
  ) => void;
}

export function KioskFaultModal({
  isOpen,
  machines,
  onClose,
  onSubmitFault,
}: KioskFaultModalProps) {
  const [faultMachineId, setFaultMachineId] = useState("");
  const [faultCategory, setFaultCategory] = useState<MachineFault["category"]>("mechanical");
  const [faultSeverity, setFaultSeverity] = useState<MachineFault["severity"]>("critical_halt");
  const [faultNote, setFaultNote] = useState("");
  const [faultSuccess, setFaultSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faultMachineId) return;

    onSubmitFault(faultMachineId, faultCategory, faultSeverity, faultNote);
    setFaultSuccess(true);
    setTimeout(() => {
      setFaultSuccess(false);
      onClose();
      setFaultNote("");
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2 text-destructive">
            <ShieldAlert className="h-5 w-5" />
            <h3 className="font-bold text-base text-foreground">Flag Machine Fault & Line Halt</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {faultSuccess ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <div className="font-bold text-sm text-foreground">Machine Fault Registered</div>
            <p className="text-xs text-muted-foreground">Station halted & maintenance work order dispatched.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Select Target Machine
              </label>
              <select
                value={faultMachineId}
                onChange={(e) => setFaultMachineId(e.target.value)}
                required
                className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none"
              >
                <option value="">-- Choose machine --</option>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.code}: {m.name} ({m.status.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Fault Category
                </label>
                <select
                  value={faultCategory}
                  onChange={(e) => setFaultCategory(e.target.value as any)}
                  className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none"
                >
                  <option value="mechanical">Mechanical Binding</option>
                  <option value="electrical">Electrical / Drive Error</option>
                  <option value="coolant">Coolant / Brix Issue</option>
                  <option value="tool_breakage">Tool Tip Breakage</option>
                  <option value="safety_guard">Safety Interlock Trip</option>
                  <option value="hydraulic">Hydraulic Pressure</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Severity Level
                </label>
                <select
                  value={faultSeverity}
                  onChange={(e) => setFaultSeverity(e.target.value as any)}
                  className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none font-semibold text-destructive"
                >
                  <option value="critical_halt">CRITICAL: Immediate Halt</option>
                  <option value="major_slowdown">Major: Complete Pass Then Stop</option>
                  <option value="minor_warning">Minor Warning: Log Only</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Defect Observation & Operator Note
              </label>
              <Input
                placeholder="e.g. Spindle chatter, insert chipped on pass 3, axis overload..."
                value={faultNote}
                onChange={(e) => setFaultNote(e.target.value)}
                className="text-xs h-9"
                required
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive" size="sm" className="font-semibold active:scale-[0.97]">
                Submit & Halt Station
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
