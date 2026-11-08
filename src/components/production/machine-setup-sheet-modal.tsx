"use client";

import { X, Wrench, Compass, Eye, ShieldCheck, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Machine } from "@/types/mesh";

interface MachineSetupSheetModalProps {
  machine: Machine;
  isOpen: boolean;
  onClose: () => void;
}

export function MachineSetupSheetModal({
  machine,
  isOpen,
  onClose,
}: MachineSetupSheetModalProps) {
  if (!isOpen) return null;

  const isSwissOrLathe = ["sliding_headstock_cnc", "cnc_turning", "manual_lathe", "geedee_lathe"].includes(machine.category);
  const isWireEdm = machine.category === "wire_cutting_edm";

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-foreground">G-Code Setup & Tooling Sheet</h3>
                <span className="font-mono text-xs font-black bg-primary/15 text-primary px-2 py-0.5 rounded">
                  {machine.code}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{machine.name} • Bay: {machine.bayLocation}</p>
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

        {/* Active Part & Work Order */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-muted/30 border border-border text-xs">
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Active Runcard</span>
            <span className="font-mono font-bold text-primary">{machine.activeRuncardId || "RC-2026-001"}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">G-Code Program</span>
            <span className="font-mono font-bold text-foreground">O0884_CORTICAL_35</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Material Spec</span>
            <span className="font-semibold text-foreground">Ti-6Al-4V ELI (Gr 23)</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Cycle Time</span>
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">03m 48s / pc</span>
          </div>
        </div>

        {/* Work Coordinate System (WCS) Datums */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Compass className="h-4 w-4 text-primary" />
            <span>Work Coordinate System (WCS) Datums</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center text-xs font-mono">
            <div className="p-2 rounded-lg bg-background border border-border">
              <span className="text-[10px] text-muted-foreground block font-sans">WCS Code</span>
              <strong className="text-primary font-bold">G54 (Part Zero)</strong>
            </div>
            <div className="p-2 rounded-lg bg-background border border-border">
              <span className="text-[10px] text-muted-foreground block font-sans">X Origin</span>
              <strong>0.0000 mm</strong>
            </div>
            <div className="p-2 rounded-lg bg-background border border-border">
              <span className="text-[10px] text-muted-foreground block font-sans">Y Origin</span>
              <strong>0.0000 mm</strong>
            </div>
            <div className="p-2 rounded-lg bg-background border border-border">
              <span className="text-[10px] text-muted-foreground block font-sans">Z Touch-Off</span>
              <strong>+1.5000 mm</strong>
            </div>
            <div className="p-2 rounded-lg bg-background border border-border">
              <span className="text-[10px] text-muted-foreground block font-sans">C-Axis Orient</span>
              <strong>0.000°</strong>
            </div>
          </div>
        </div>

        {/* Tool Schedule Table */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-bold text-foreground">
              <Wrench className="h-4 w-4 text-primary" />
              <span>Turret / Magazine Tool Offset Schedule</span>
            </div>
            <Badge variant="outline" className="text-[10px]">
              High Pressure Coolant: 70 Bar (1000 PSI)
            </Badge>
          </div>

          <div className="border border-border rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-muted/50 border-b border-border text-[11px] text-muted-foreground">
                <tr>
                  <th className="p-2">Pocket</th>
                  <th className="p-2">Description / Geometry</th>
                  <th className="p-2">Tool Offset (H/D)</th>
                  <th className="p-2">Stickout</th>
                  <th className="p-2">Wear Life</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-[11px]">
                <tr>
                  <td className="p-2 font-bold text-primary">T01 (T0101)</td>
                  <td className="p-2 font-sans font-medium text-foreground">
                    OD Rough Turn (CCMT 060204 Grade TiAlN)
                  </td>
                  <td className="p-2">X: -0.004 | Z: +0.000</td>
                  <td className="p-2">25.0 mm</td>
                  <td className="p-2 text-emerald-600 dark:text-emerald-400 font-semibold">82% (140 pcs left)</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-primary">T02 (T0202)</td>
                  <td className="p-2 font-sans font-medium text-foreground">
                    Thread Whirling Ring (M3.5 Cortical Quad-Lead)
                  </td>
                  <td className="p-2">X: +0.002 | Z: -0.001</td>
                  <td className="p-2">18.5 mm</td>
                  <td className="p-2 text-amber-600 dark:text-amber-400 font-semibold">41% (68 pcs left)</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-primary">T03 (T0303)</td>
                  <td className="p-2 font-sans font-medium text-foreground">
                    Hexalobular Torx T15 Broach / Milling Endmill
                  </td>
                  <td className="p-2">X: 0.000 | Z: +0.005</td>
                  <td className="p-2">14.0 mm</td>
                  <td className="p-2 text-emerald-600 dark:text-emerald-400 font-semibold">94% (310 pcs left)</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold text-primary">T04 (T0404)</td>
                  <td className="p-2 font-sans font-medium text-foreground">
                    Part-Off / Cutoff Blade 1.5mm Neutral (DLC)
                  </td>
                  <td className="p-2">X: +0.000 | Z: -0.002</td>
                  <td className="p-2">22.0 mm</td>
                  <td className="p-2 text-emerald-600 dark:text-emerald-400 font-semibold">76% (190 pcs left)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Quality First-Piece Checklist */}
        <div className="p-3 rounded-xl bg-muted/20 border border-border text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-foreground">
            <Eye className="h-4 w-4 text-emerald-600" />
            <span>First-Off QC Critical Dimensions (Mitutoyo Calibrated Micrometer)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <div className="flex items-center justify-between p-2 rounded bg-background border border-border/80">
              <span className="text-muted-foreground">Major Thread Diameter:</span>
              <span className="font-mono font-bold text-foreground">Ø3.500 mm (±0.020)</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-background border border-border/80">
              <span className="text-muted-foreground">Torx Drive Depth:</span>
              <span className="font-mono font-bold text-foreground">1.800 mm (+0.05 / -0.00)</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>ISO 13485:2016 Medical CAM Revision Controlled</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="gap-1.5 text-xs active:scale-[0.97]"
            >
              <Printer className="h-3.5 w-3.5" /> Print Shop Sheet
            </Button>
            <Button size="sm" onClick={onClose} className="text-xs active:scale-[0.97]">
              Close Sheet
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
