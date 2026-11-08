"use client";

import { useState } from "react";
import { ShieldCheck, CheckCircle2, AlertTriangle, X, Wrench, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { NCRRecord } from "@/types/mesh";
import { MeshStore } from "@/lib/mesh-store";

interface MrbDispositionModalProps {
  ncr: NCRRecord;
  isOpen: boolean;
  onClose: () => void;
  onResolved: () => void;
}

export function MrbDispositionModal({
  ncr,
  isOpen,
  onClose,
  onResolved,
}: MrbDispositionModalProps) {
  const [rootCause, setRootCause] = useState("Tool flank wear on insert caused dimensional drift beyond upper tolerance band.");
  const [correctiveAction, setCorrectiveAction] = useState("Insert indexed on station turret. First-article dimensional verification passed with Cpk > 1.33.");
  const [disposition, setDisposition] = useState<NCRRecord["disposition"]>("rework");
  const [qaEngineer, setQaEngineer] = useState("Dr. K. Swaminathan (QA Head)");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    MeshStore.resolveNCR(ncr.id, `${rootCause} — ${correctiveAction} [Sign-off: ${qaEngineer}]`, disposition);
    onResolved();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-foreground">Material Review Board (MRB) Clearance</h3>
                <span className="font-mono text-xs font-black bg-amber-500/15 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded">
                  {ncr.ncrNumber || ncr.id}
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-mono">Runcard: {ncr.runcardId} • Affected Qty: {ncr.affectedQty} pcs</p>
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

        {/* Defect Context */}
        <div className="p-3 rounded-xl bg-muted/30 border border-border space-y-1 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground font-semibold">Defect Category:</span>
            <span className="capitalize font-mono font-bold text-foreground">{ncr.defectCategory}</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-[10px] uppercase font-bold">Defect Description</span>
            <p className="text-foreground mt-0.5">{ncr.description}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {/* MRB Final Disposition */}
          <div className="space-y-1.5">
            <label className="font-bold text-foreground">MRB Final Disposition Authority</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "rework", label: "Approved Rework", icon: Wrench, color: "text-amber-600 border-amber-500/40" },
                { key: "concession", label: "Accept Concession", icon: CheckCircle2, color: "text-emerald-600 border-emerald-500/40" },
                { key: "scrap", label: "Scrap & Purge", icon: Trash2, color: "text-destructive border-destructive/40" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setDisposition(opt.key as any)}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                    disposition === opt.key
                      ? "bg-primary/10 border-primary font-bold shadow-xs"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <opt.icon className="h-4 w-4" />
                  <span className="text-[11px]">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Root Cause Analysis */}
          <div className="space-y-1">
            <label className="font-semibold text-foreground">Root Cause Analysis (5-Whys / Fishbone)</label>
            <textarea
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              required
              rows={2}
              className="w-full bg-muted/60 border border-border rounded-lg p-2 text-xs text-foreground outline-none resize-none"
            />
          </div>

          {/* Corrective Action (CAPA) */}
          <div className="space-y-1">
            <label className="font-semibold text-foreground">Corrective & Preventative Action (CAPA Plan)</label>
            <textarea
              value={correctiveAction}
              onChange={(e) => setCorrectiveAction(e.target.value)}
              required
              rows={2}
              className="w-full bg-muted/60 border border-border rounded-lg p-2 text-xs text-foreground outline-none resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-foreground">MRB Authorizing Quality Authority</label>
            <Input
              value={qaEngineer}
              onChange={(e) => setQaEngineer(e.target.value)}
              required
              className="h-8 text-xs font-medium"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/60">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-xs">
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white active:scale-[0.97]"
            >
              <Check className="h-3.5 w-3.5" /> Sign MRB Disposition & Lift Hold
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
