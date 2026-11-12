"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Scan, CheckCircle2 } from "lucide-react";

interface KioskScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KioskScannerModal({ isOpen, onClose }: KioskScannerModalProps) {
  const [scannedCode, setScannedCode] = useState("");
  const [scanResult, setScanResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleScanSimulate = (code: string) => {
    if (!code) return;
    setScannedCode(code);
    if (code.startsWith("RC-")) {
      setScanResult(`Runcard ${code} Verified: Patient Specific Implant | In-Process CAM 5-Axis Milling.`);
    } else if (code.startsWith("LOT-")) {
      setScanResult(`Material Barcode ${code}: Ti-6Al-4V ELI (ASTM F136). Mill Test Certificate MTC-9821 Validated.`);
    } else if (code.startsWith("TOOL-")) {
      setScanResult(`Tooling Tag ${code}: Sandvik CoroMill Insert. Remaining cutting life: 142 mins.`);
    } else {
      setScanResult(`Valid Industrial Barcode ${code}. Line clearance accepted.`);
    }
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2 text-primary">
            <Scan className="h-5 w-5" />
            <h3 className="font-bold text-base text-foreground">Barcode / 2D Scanner Station</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Simulate hardware USB HID scan or tap preset sample tags to verify line clearance.
        </p>

        <div className="space-y-2">
          <label className="text-[11px] font-semibold text-muted-foreground block">
            Direct Barcode String Entry
          </label>
          <div className="flex gap-2">
            <Input
              placeholder="Scan or type barcode string..."
              value={scannedCode}
              onChange={(e) => setScannedCode(e.target.value)}
              className="text-xs h-9 font-mono"
            />
            <Button size="sm" onClick={() => handleScanSimulate(scannedCode)}>
              Parse
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
            Quick Scan Sample Tags
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => handleScanSimulate("RC-2026-001")}
              className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/70 text-left font-mono text-[11px]"
            >
              RC-2026-001 (PSI)
            </button>
            <button
              type="button"
              onClick={() => handleScanSimulate("LOT-TI-2026-092")}
              className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/70 text-left font-mono text-[11px]"
            >
              LOT-TI-2026-092
            </button>
            <button
              type="button"
              onClick={() => handleScanSimulate("TOOL-WHIRL-02")}
              className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/70 text-left font-mono text-[11px]"
            >
              TOOL-WHIRL-02
            </button>
            <button
              type="button"
              onClick={() => handleScanSimulate("CAL-MIC-004")}
              className="p-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/70 text-left font-mono text-[11px]"
            >
              CAL-MIC-004
            </button>
          </div>
        </div>

        {scanResult && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Barcode Recognized
            </div>
            <p className="text-[11px] leading-relaxed">{scanResult}</p>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
