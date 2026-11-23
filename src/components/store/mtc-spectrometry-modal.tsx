"use client";

import { useState } from "react";
import { FileCheck2, CheckCircle2, AlertTriangle, ArrowUpRight, X, ShieldCheck, Download } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RawMaterialLot } from "@/types/mesh";

interface MtcSpectrometryModalProps {
  lot: RawMaterialLot;
  isOpen: boolean;
  onClose: () => void;
  onReleaseQuarantine?: (lotId: string) => void;
}

interface ChemicalElement {
  symbol: string;
  name: string;
  measured: number;
  min?: number;
  max: number;
  unit: string;
}

export function MtcSpectrometryModal({
  lot,
  isOpen,
  onClose,
  onReleaseQuarantine,
}: MtcSpectrometryModalProps) {
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [authorized, setAuthorized] = useState(lot.status === "active");
  const [exported, setExported] = useState(false);

  if (!isOpen) return null;

  // ASTM F136 Ti-6Al-4V ELI (Grade 23) Specification Standards
  const chemicalElements: ChemicalElement[] = [
    { symbol: "Al", name: "Aluminum", measured: 6.12, min: 5.50, max: 6.50, unit: "%" },
    { symbol: "V", name: "Vanadium", measured: 4.02, min: 3.50, max: 4.50, unit: "%" },
    { symbol: "Fe", name: "Iron", measured: 0.14, min: 0.00, max: 0.25, unit: "%" },
    { symbol: "O", name: "Oxygen (ELI)", measured: 0.11, min: 0.00, max: 0.13, unit: "%" },
    { symbol: "C", name: "Carbon", measured: 0.02, min: 0.00, max: 0.08, unit: "%" },
    { symbol: "N", name: "Nitrogen", measured: 0.012, min: 0.00, max: 0.05, unit: "%" },
    { symbol: "H", name: "Hydrogen", measured: 0.004, min: 0.00, max: 0.0125, unit: "%" },
  ];

  const handleAuthorize = () => {
    setIsAuthorizing(true);
    setTimeout(() => {
      setAuthorized(true);
      setIsAuthorizing(false);
      if (onReleaseQuarantine) {
        onReleaseQuarantine(lot.id);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-foreground">Mill Test Certificate (MTC) & OES Spectrometry</h3>
                <Badge variant={authorized ? "success" : "warning"} className="text-[10px]">
                  {authorized ? "Released to Production" : "Quarantine Hold"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground font-mono">
                Heat: {lot.heatNumber} • Lot: {lot.lotNumber}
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

        {/* Lot Spec Card */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-muted/30 border border-border text-xs">
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Material Grade</span>
            <span className="font-semibold text-foreground">{lot.grade || "Ti-6Al-4V ELI (Gr 23)"}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Manufacturer / Mill</span>
            <span className="font-semibold text-foreground">{lot.supplier}</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Standard Spec</span>
            <span className="font-semibold text-foreground">ASTM F136 / ISO 5832-3</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">Tensile Strength (UTS)</span>
            <span className="font-semibold font-mono text-emerald-600 dark:text-emerald-400">935 MPa (Min: 860)</span>
          </div>
        </div>

        {/* Spectrometry Tolerance Bars */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-foreground uppercase tracking-wider text-[11px]">
              Spectrometric Elemental Assay (ASTM F136 Tolerance Compliance)
            </span>
            <span className="text-[11px] font-mono text-muted-foreground">
              Instrument: Oxford Instruments PMI Master Smart
            </span>
          </div>

          <div className="space-y-2.5">
            {chemicalElements.map((elem) => {
              const minVal = elem.min ?? 0;
              const maxVal = elem.max;
              const inRange = elem.measured >= minVal && elem.measured <= maxVal;
              // Normalize progress percentage relative to [0, maxVal * 1.25]
              const displayRange = maxVal * 1.2;
              const fillPct = Math.min(100, (elem.measured / displayRange) * 100);
              const minMarkerPct = minVal > 0 ? (minVal / displayRange) * 100 : null;
              const maxMarkerPct = (maxVal / displayRange) * 100;

              return (
                <div key={elem.symbol} className="p-2.5 rounded-xl bg-background border border-border/80 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-primary w-6">{elem.symbol}</span>
                      <span className="text-muted-foreground">{elem.name}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="text-muted-foreground text-[11px]">
                        Spec: {minVal > 0 ? `${minVal} - ` : "< "}{maxVal}{elem.unit}
                      </span>
                      <span className={`font-bold tabular-nums ${inRange ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}>
                        {elem.measured}{elem.unit}
                      </span>
                      {inRange ? (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          PASS
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-destructive/10 text-destructive">
                          FAIL
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Visual Tolerance Bar */}
                  <div className="relative h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        inRange ? "bg-emerald-500" : "bg-destructive"
                      }`}
                      style={{ width: `${fillPct}%` }}
                    />
                    {minMarkerPct !== null && (
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-foreground/40"
                        style={{ left: `${minMarkerPct}%` }}
                        title={`Min limit: ${minVal}`}
                      />
                    )}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-foreground/60"
                      style={{ left: `${maxMarkerPct}%` }}
                      title={`Max limit: ${maxVal}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Verification Footer */}
        <div className="p-3 rounded-xl bg-muted/20 border border-border text-xs flex items-center justify-between">
          <div>
            <span className="text-muted-foreground block text-[11px]">Quality Metallurgist Sign-off</span>
            <span className="font-semibold text-foreground">
              {lot.qcApprovedBy || (authorized ? "Dr. K. Swaminathan (QA Head) - Approved" : "Pending Receiving Inspection")}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-600 font-semibold text-xs">
            <ShieldCheck className="h-4 w-4" />
            <span>21 CFR 820.80 Receiving Acceptance</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          <Button variant="ghost" size="sm" onClick={onClose} className="text-xs">
            Close
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setExported(true);
                setTimeout(() => setExported(false), 2000);
              }}
              className="gap-1.5 text-xs active:scale-[0.97]"
            >
              {exported ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Download className="h-3.5 w-3.5" />}
              {exported ? "MTC PDF Downloaded" : "Export MTC PDF"}
            </Button>
            {!authorized && (
              <Button
                size="sm"
                onClick={handleAuthorize}
                disabled={isAuthorizing}
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 text-xs font-semibold active:scale-[0.97]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isAuthorizing ? "Authorizing..." : "Authorize Spectrometry & Release Lot"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
