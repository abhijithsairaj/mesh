"use client";

import { useState } from "react";
import { MeshStore } from "@/lib/mesh-store";
import { ElectronicSignatureRecord } from "@/types/mesh-terminal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  KeyRound,
  X,
  CheckCircle2,
  AlertCircle,
  FileCheck,
} from "lucide-react";

interface ESignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSigned: (signature: ElectronicSignatureRecord) => void;
  title: string;
  meaning: ElectronicSignatureRecord["meaning"];
  runcardId?: string;
  stepName?: string;
}

export function ESignatureModal({
  isOpen,
  onClose,
  onSigned,
  title,
  meaning,
  runcardId,
  stepName,
}: ESignatureModalProps) {
  const [operatorName, setOperatorName] = useState("Arun Nair");
  const [badgeId, setBadgeId] = useState("EMP-001");
  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (pin.length !== 4) {
      setErrorMsg("Please enter your valid 4-digit PIN.");
      return;
    }

    // In demo environment, any 4-digit numeric PIN is verified
    const sig = MeshStore.recordSignature(
      operatorName,
      "Lead Manufacturing Operator",
      badgeId,
      meaning,
      runcardId,
      stepName
    );

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setPin("");
      setErrorMsg(null);
      onSigned(sig);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 select-none">
      <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2 text-primary">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h3 className="font-bold text-base text-foreground">21 CFR Part 11 Electronic Signature</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <div className="font-bold text-sm text-foreground">Electronic Signature Verified</div>
            <p className="text-xs text-muted-foreground">Audit record recorded into immutable DHR ledger.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="p-3 rounded-2xl bg-muted/40 border border-border/60 space-y-1.5">
              <div className="font-semibold text-foreground text-xs">{title}</div>
              <div className="text-[11px] text-muted-foreground">
                Meaning: <strong className="text-primary font-semibold">{meaning}</strong>
              </div>
              {runcardId && (
                <div className="text-[10px] font-mono text-muted-foreground">
                  Binding: {runcardId} {stepName ? `• ${stepName}` : ""}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Signer Full Name
                </label>
                <Input
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  required
                  className="text-xs h-8 font-medium"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Badge ID
                </label>
                <Input
                  value={badgeId}
                  onChange={(e) => setBadgeId(e.target.value)}
                  required
                  className="text-xs h-8 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                Enter 4-Digit Operator PIN to Sign
              </label>
              <div className="relative">
                <KeyRound className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  type="password"
                  maxLength={4}
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setPin(val);
                    setErrorMsg(null);
                  }}
                  required
                  autoFocus
                  className="pl-8 text-sm h-9 tracking-widest font-mono font-bold"
                />
              </div>
              {errorMsg && <p className="text-[11px] text-destructive mt-1">{errorMsg}</p>}
            </div>

            <div className="p-2.5 rounded-xl bg-muted/30 border border-border/40 text-[10px] text-muted-foreground leading-relaxed">
              By entering your PIN, you execute a legally binding electronic signature equivalent to a handwritten signature pursuant to FDA 21 CFR Part 11.
            </div>

            <div className="pt-1 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="font-semibold gap-1.5 shadow-xs">
                <FileCheck className="h-3.5 w-3.5" /> Execute Signature
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
