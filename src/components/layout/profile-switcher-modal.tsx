"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { TerminalOperator } from "@/types/mesh-terminal";
import { OperatorStore } from "@/lib/operator-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  UserCheck,
  X,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Lock,
} from "lucide-react";

interface ProfileSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentOperator: TerminalOperator;
  onAuthenticated?: (op: TerminalOperator) => void;
}

export function ProfileSwitcherModal({
  isOpen,
  onClose,
  currentOperator,
  onAuthenticated,
}: ProfileSwitcherModalProps) {
  const [roster, setRoster] = useState<TerminalOperator[]>([]);
  const [selectedBadgeId, setSelectedBadgeId] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const pinInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setRoster(OperatorStore.getRoster());
    setSelectedBadgeId("");
    setPin("");
    setError(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const selectedOp = roster.find(
    (op) => op.badgeId.toLowerCase() === selectedBadgeId.trim().toLowerCase()
  );

  const handleSelectProfile = (op: TerminalOperator) => {
    setSelectedBadgeId(op.badgeId);
    setPin("");
    setError(null);
    setTimeout(() => pinInputRef.current?.focus(), 40);
  };

  const handleVerifyAndSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedId = selectedBadgeId.trim();
    if (!trimmedId) {
      setError("Enter or select a User / Badge ID first.");
      return;
    }
    if (pin.length !== 4) {
      setError("Enter the 4-digit security PIN.");
      return;
    }

    const verified = OperatorStore.verifyCredentials(trimmedId, pin);
    if (!verified) {
      setError("Invalid User ID or 4-digit PIN. Please try again.");
      setPin("");
      pinInputRef.current?.focus();
      return;
    }

    OperatorStore.setActiveOperator(verified);
    if (onAuthenticated) onAuthenticated(verified);
    onClose();
  };

  const handleLockKiosk = () => {
    onClose();
    setTimeout(() => {
      window.dispatchEvent(new Event("mesh-lock-kiosk"));
    }, 50);
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-card border border-border p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/70">
          <div className="flex items-center gap-2 text-foreground font-bold text-sm">
            <UserCheck className="h-4 w-4 text-primary" />
            <span>Switch User Profile</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors active:scale-[0.95]"
            aria-label="Close switcher"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Roster Quick-Pick (Selects Badge ID, still requires PIN) */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            1. Select Profile or Enter User ID
          </div>
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {roster.map((op) => {
              const isCurrent =
                op.id === currentOperator.id || op.badgeId === currentOperator.badgeId;
              const isSelected =
                op.badgeId.toLowerCase() === selectedBadgeId.trim().toLowerCase();

              return (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => handleSelectProfile(op)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-colors active:scale-[0.98] ${
                    isSelected
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : isCurrent
                      ? "border-border bg-muted/40"
                      : "border-border/70 hover:bg-muted/50 hover:border-border"
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-xs text-foreground truncate">
                        {op.name}
                      </span>
                      <Badge
                        variant={
                          op.role === "admin"
                            ? "default"
                            : op.role === "supervisor"
                            ? "secondary"
                            : "outline"
                        }
                        className={`text-[9px] uppercase font-mono px-1.5 py-0 ${
                          op.role === "store"
                            ? "border-blue-500/40 bg-blue-500/10 text-blue-600"
                            : op.role === "maintenance"
                            ? "border-orange-500/40 bg-orange-500/10 text-orange-600"
                            : ""
                        }`}
                      >
                        {op.role}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                      ID: {op.badgeId}
                    </div>
                  </div>
                  {isCurrent ? (
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      Current
                    </Badge>
                  ) : isSelected ? (
                    <Badge variant="default" className="text-[10px] shrink-0">
                      Selected
                    </Badge>
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Credential Verification Form */}
        <form onSubmit={handleVerifyAndSwitch} className="space-y-3 pt-2 border-t border-border/70">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            2. Verify Credentials
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-muted-foreground">
                User / Badge ID
              </label>
              <Input
                value={selectedBadgeId}
                onChange={(e) => {
                  setSelectedBadgeId(e.target.value);
                  setError(null);
                }}
                placeholder="e.g. EMP-001"
                className="h-9 text-xs font-mono uppercase"
                autoComplete="off"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-muted-foreground">
                4-Digit PIN
              </label>
              <Input
                ref={pinInputRef}
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setPin(digits);
                  setError(null);
                }}
                placeholder="••••"
                className="h-9 text-xs font-mono tracking-widest"
                autoComplete="off"
              />
            </div>
          </div>

          {selectedOp && (
            <div className="text-[11px] text-muted-foreground flex items-center gap-1.5 bg-muted/40 px-2.5 py-1.5 rounded-lg">
              <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="truncate">
                Authenticating as <strong className="text-foreground">{selectedOp.name}</strong> ({selectedOp.role})
              </span>
            </div>
          )}

          {error && (
            <div className="text-[11px] text-destructive flex items-center gap-1.5 bg-destructive/10 border border-destructive/20 px-2.5 py-1.5 rounded-lg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLockKiosk}
              className="h-9 text-xs gap-1.5 border-border/80 text-muted-foreground hover:text-foreground active:scale-[0.97]"
            >
              <Lock className="h-3.5 w-3.5 text-primary" />
              <span>Lock Keypad</span>
            </Button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-9 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!selectedBadgeId.trim() || pin.length !== 4}
                className="h-9 text-xs font-semibold gap-1.5 active:scale-[0.97]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Verify & Switch</span>
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
