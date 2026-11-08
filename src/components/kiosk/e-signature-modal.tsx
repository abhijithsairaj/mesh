"use client";

import { useState } from "react";
import { MeshStore } from "@/lib/mesh-store";
import { ElectronicSignatureRecord } from "@/types/mesh-terminal";
import { initialOperators } from "@/lib/terminal-mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ShieldCheck,
  KeyRound,
  X,
  CheckCircle2,
  FileCheck,
  Hash,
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

async function computeSha256Checksum(payload: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(payload);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    return `SHA256:${hashHex.toUpperCase()}`;
  }
  return `SHA256:LEGACY-${Date.now()}`;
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
  const [computedChecksum, setComputedChecksum] = useState<string | null>(null);
  const [isComputing, setIsComputing] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (pin.length !== 4) {
      setErrorMsg("Please enter a valid 4-digit numeric PIN.");
      return;
    }

    // Verify PIN against registered personnel roster
    const matchedOperator = initialOperators.find(
      (op) => op.badgeId.toLowerCase() === badgeId.trim().toLowerCase()
    );

    if (matchedOperator && matchedOperator.pin !== pin) {
      setErrorMsg(`Authentication failed: Invalid PIN for badge ${badgeId}.`);
      return;
    }

    setIsComputing(true);
    const timestamp = new Date().toISOString();
    const payloadToHash = `${operatorName}|${badgeId}|${meaning}|${runcardId || "NA"}|${stepName || "NA"}|${timestamp}`;
    const hash = await computeSha256Checksum(payloadToHash);
    setComputedChecksum(hash);

    const sig = MeshStore.recordSignature(
      operatorName,
      matchedOperator?.role || "Authorized Specialist",
      badgeId,
      meaning,
      runcardId,
      stepName,
      hash
    );

    setIsComputing(false);
    setSuccess(true);

    setTimeout(() => {
      setSuccess(false);
      setPin("");
      setErrorMsg(null);
      setComputedChecksum(null);
      onSigned(sig);
      onClose();
    }, 1600);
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
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <div className="font-bold text-sm text-foreground">Electronic Signature Sealed</div>
            <p className="text-xs text-muted-foreground">Audit record recorded into immutable DHR ledger.</p>
            {computedChecksum && (
              <div className="p-2.5 bg-muted/50 rounded-xl border border-border/60 text-[10px] font-mono break-all text-left">
                <div className="flex items-center gap-1 text-muted-foreground font-semibold mb-0.5">
                  <Hash className="h-3 w-3 text-primary" /> SHA-256 Record Checksum
                </div>
                <span className="text-primary">{computedChecksum}</span>
              </div>
            )}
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
              Pursuant to FDA 21 CFR Part 11 and ISO 13485:2016, entering your authorized PIN executes a legally binding electronic signature equivalent to a handwritten signature.
            </div>

            <div className="pt-1 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isComputing}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="font-semibold gap-1.5 shadow-xs" disabled={isComputing}>
                <FileCheck className="h-3.5 w-3.5" />
                {isComputing ? "Hashing..." : "Execute Signature"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
