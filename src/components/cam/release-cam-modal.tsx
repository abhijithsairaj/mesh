"use client";

import { useState } from "react";
import { X, FileCode, CheckCircle2, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MeshStore } from "@/lib/mesh-store";
import { CamProgram } from "@/lib/engineering-store";

interface ReleaseCamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<CamProgram, "id" | "updatedAt">) => void;
}

export function ReleaseCamModal({ isOpen, onClose, onSubmit }: ReleaseCamModalProps) {
  const runcards = MeshStore.getRuncards();
  const machines = MeshStore.getMachines();

  const [code, setCode] = useState(`CAM-CNC-${Math.floor(100 + Math.random() * 900)}`);
  const [name, setName] = useState("5-Axis Pocketing & Finishing");
  const [targetMachine, setTargetMachine] = useState(machines[4]?.name || "Hermle C42 5-Axis VMC");
  const [runcardId, setRuncardId] = useState(runcards[0]?.id || "RC-2026-001");
  const [version, setVersion] = useState("Rev 1.0");
  const [cycleTimeMin, setCycleTimeMin] = useState(12.5);
  const [zeroDatum, setZeroDatum] = useState("G54: Top-Left Billet Corner (Z0 = Top Stock)");
  const [gCodeFileName, setGCodeFileName] = useState("component_machining_v1.nc");
  const [programmer, setProgrammer] = useState("K. Anand (CAM Lead)");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const machineObj = machines.find((m) => m.name === targetMachine || m.code === targetMachine);
    onSubmit({
      code,
      name,
      machineType: machineObj?.category || "5-Axis VMC",
      targetMachine,
      runcardId,
      version,
      cycleTimeMin: Number(cycleTimeMin) || 10,
      zeroDatum,
      gCodeFileName,
      status: "released",
      programmer,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-lg w-full shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border/80">
          <div className="flex items-center gap-2 text-primary">
            <FileCode className="h-5 w-5" />
            <h3 className="text-base font-bold text-foreground">Release CNC / CAM Program</h3>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm font-bold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Program Code
              </label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="h-8 font-mono text-xs"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Linked Work Order / Runcard
              </label>
              <select
                value={runcardId}
                onChange={(e) => setRuncardId(e.target.value)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs font-mono"
              >
                {runcards.map((r: any) => (
                  <option key={r.id} value={r.id}>
                    {r.id} — {r.productName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Operation / Program Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-8 text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Target Fleet Machine
              </label>
              <select
                value={targetMachine}
                onChange={(e) => setTargetMachine(e.target.value)}
                className="w-full h-8 px-2 rounded-lg border border-border/80 bg-background text-xs"
              >
                {machines.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.code} — {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Cycle Time (Minutes)
              </label>
              <Input
                type="number"
                step="0.1"
                min="0.1"
                value={cycleTimeMin}
                onChange={(e) => setCycleTimeMin(Number(e.target.value))}
                className="h-8 text-xs font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Revision / Version
              </label>
              <Input
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="h-8 text-xs font-mono"
                required
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                NC / G-Code File Name
              </label>
              <Input
                value={gCodeFileName}
                onChange={(e) => setGCodeFileName(e.target.value)}
                className="h-8 text-xs font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
              Part Zero Datum Reference
            </label>
            <Input
              value={zeroDatum}
              onChange={(e) => setZeroDatum(e.target.value)}
              className="h-8 text-xs font-mono"
              required
            />
          </div>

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
              Release Program & Verify DNC
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
