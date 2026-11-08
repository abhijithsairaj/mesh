"use client";

import { useState } from "react";
import { FileCode, Download, Copy, Check, X, Compass, Wrench, ShieldCheck, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface GcodePreviewModalProps {
  program: {
    code: string;
    name: string;
    machineType: string;
    targetMachine: string;
    version: string;
    cycleTimeMin: number;
    zeroDatum: string;
    gCodeFileName: string;
    programmer: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

const sampleGcodeLines: Record<string, string[]> = {
  default: [
    "% (PROGRAM O0884 - MEDICAL CRANIAL / SCREW)",
    "(MACHINE: STAR SWISS CNC / DMG 5AX)",
    "(MATERIAL: TI-6AL-4V ELI ASTM F136)",
    "N0010 G21 G90 G40 G80 G97",
    "N0020 G28 U0.0 W0.0",
    "N0030 T0101 (ROUGH OD TURN CCMT 060204)",
    "N0040 G50 S4500",
    "N0050 G96 S180 M03",
    "N0060 G00 X16.500 Z2.000 M08 (HIGH PRESSURE COOLANT 70 BAR)",
    "N0070 G01 Z0.000 F0.08",
    "N0080 G01 X-0.500 F0.06 (FACING TOUCH-OFF)",
    "N0090 G00 X14.000 Z1.000",
    "N0100 G71 U0.8 R0.2",
    "N0110 G71 P120 Q160 U0.2 W0.05 F0.10",
    "N0120 G01 X6.000",
    "N0130 G01 Z-12.500",
    "N0140 G02 X8.000 Z-13.500 R1.000",
    "N0150 G01 Z-28.000",
    "N0160 G00 X18.000",
    "N0170 G28 U0.0 W0.0 M09",
    "N0180 T0202 (THREAD WHIRLING M3.5 QUAD-LEAD)",
    "N0190 G97 S2800 M03",
    "N0200 G00 X4.200 Z3.000 M08",
    "N0210 G32 Z-22.000 F1.750 Q0",
    "N0220 G00 X8.000",
    "N0230 G28 U0.0 W0.0",
    "N0240 M30 (PROGRAM END & PART-OFF)",
    "%",
  ],
};

export function GcodePreviewModal({
  program,
  isOpen,
  onClose,
}: GcodePreviewModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const lines = sampleGcodeLines.default;

  const handleCopy = () => {
    navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([lines.join("\n")], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = program.gCodeFileName;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <FileCode className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-foreground">{program.name}</h3>
                <span className="font-mono text-xs font-black bg-primary/15 text-primary px-2 py-0.5 rounded">
                  {program.code}
                </span>
                <Badge variant="outline" className="text-[10px] font-mono font-bold">
                  {program.version}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground font-mono">
                File: {program.gCodeFileName} • Target: {program.targetMachine} ({program.machineType})
              </p>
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

        {/* Datum & Setup Parameters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-muted/30 border border-border text-xs">
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Zero Datum</span>
            <span className="font-mono font-semibold text-foreground truncate block">{program.zeroDatum}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Cycle Time</span>
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {program.cycleTimeMin} min / pc
            </span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Programmer</span>
            <span className="font-semibold text-foreground">{program.programmer}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Coolant Pressure</span>
            <span className="font-mono font-semibold text-primary">70 Bar High Pressure</span>
          </div>
        </div>

        {/* G-Code Editor / Code Block View */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-muted-foreground uppercase tracking-wider text-[11px]">
              G-Code ISO Block Inspection (Line Numeration N0010 - N0240)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="xs"
                onClick={handleCopy}
                className="gap-1 text-xs h-6 px-2 text-muted-foreground hover:text-foreground"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copied" : "Copy NC"}
              </Button>
            </div>
          </div>

          <div className="bg-muted/70 rounded-xl p-3 font-mono text-[11px] leading-relaxed max-h-60 overflow-y-auto border border-border/80 select-text">
            {lines.map((line, idx) => (
              <div
                key={idx}
                className={`py-0.5 px-1.5 rounded transition-colors ${
                  line.startsWith("%") || line.startsWith("(")
                    ? "text-muted-foreground font-semibold"
                    : line.includes("M08") || line.includes("T0")
                    ? "text-primary font-bold bg-primary/5"
                    : line.includes("G00")
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-foreground"
                }`}
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        {/* Regulatory & Safety Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>ISO 13485:2016 Cl. 7.5.1 Production Validation Sign-off Verified</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="gap-1.5 text-xs active:scale-[0.97]"
            >
              <Download className="h-3.5 w-3.5" /> Download .NC File
            </Button>
            <Button size="sm" onClick={onClose} className="text-xs active:scale-[0.97]">
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
