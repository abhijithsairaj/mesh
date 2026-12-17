"use client";

import { useState, useEffect } from "react";
import { TerminalOperator } from "@/types/mesh-terminal";
import { OperatorStore } from "@/lib/operator-store";
import { Button } from "@/components/ui/button";
import { KeyRound, Radio, Shield, Sparkles, X } from "lucide-react";

interface KioskGateProps {
  children: React.ReactNode;
}

export function KioskGate({ children }: KioskGateProps) {
  const [operator, setOperator] = useState<TerminalOperator | null>(null);
  const [roster, setRoster] = useState<TerminalOperator[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [pin, setPin] = useState("");
  const [errorShake, setErrorShake] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Lockout countdown timer
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  // Load session from OperatorStore on mount
  useEffect(() => {
    setOperator(OperatorStore.getActiveOperator());
    setRoster(OperatorStore.getRoster());

    const unsub = OperatorStore.subscribe(() => {
      setOperator(OperatorStore.getActiveOperator());
      setRoster(OperatorStore.getRoster());
    });

    // Enforce cold-start default to manufacturing only if uninitialized
    try {
      const savedArch = localStorage.getItem("mesh_active_archetypes");
      if (!savedArch) {
        localStorage.setItem("mesh_active_archetypes", JSON.stringify(["manufacturing"]));
        window.dispatchEvent(new CustomEvent("mesh-archetypes-changed", { detail: ["manufacturing"] }));
      }
    } catch {
      // ignore
    }

    const lockHandler = () => {
      setIsLocked(true);
      setPin("");
    };

    window.addEventListener("mesh-lock-kiosk", lockHandler);
    return () => {
      unsub();
      window.removeEventListener("mesh-lock-kiosk", lockHandler);
    };
  }, []);

  // Listen for hardware keypad numbers when locked
  useEffect(() => {
    if (!isLocked) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        handleBackspace();
      } else if (e.key === "Escape") {
        setIsLocked(false);
        setPin("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLocked, pin]);

  const handleDigit = (digit: string) => {
    if (lockoutSeconds > 0) return; // Prevent input while locked out
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    if (lockoutSeconds > 0) return;
    setPin((prev) => prev.slice(0, -1));
  };

  const verifyPin = (enteredPin: string) => {
    if (lockoutSeconds > 0) return;

    const matched = OperatorStore.verifyPin(enteredPin);
    if (matched) {
      OperatorStore.setActiveOperator(matched);
      setOperator(OperatorStore.sanitize(matched));
      setIsLocked(false);
      setPin("");
      setFailedAttempts(0);
    } else {
      const nextFailed = failedAttempts + 1;
      setFailedAttempts(nextFailed);
      setErrorShake(true);

      if (nextFailed >= 5) {
        setLockoutSeconds(30); // 30s lockout after 5 consecutive failed attempts
        setFailedAttempts(0);
      }

      setTimeout(() => {
        setErrorShake(false);
        setPin("");
      }, 600);
    }
  };

  const handleSimulateRfid = (op: TerminalOperator) => {
    OperatorStore.setActiveOperator(op);
    setOperator(OperatorStore.sanitize(op));
    setIsLocked(false);
    setPin("");
    setFailedAttempts(0);
    setLockoutSeconds(0);
  };

  return (
    <>
      {/* Main Clean Application Interface */}
      {children}

      {/* KioskGate 4-Digit PIN Keypad Overlay */}
      {isLocked && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in select-none">
          <div
            className={`relative bg-card border border-border/90 rounded-3xl p-8 max-w-sm w-full shadow-2xl flex flex-col items-center space-y-6 transition-transform ${
              errorShake ? "animate-shake border-destructive ring-2 ring-destructive/40" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => setIsLocked(false)}
              className="absolute top-4 right-4 h-8 w-8 rounded-full border border-border/70 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="text-center space-y-1">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3 shadow-inner">
                <KeyRound className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-black tracking-tight text-foreground">
                Kiosk Terminal Login
              </h2>
              <p className="text-xs text-muted-foreground">
                Enter your 4-digit operator PIN or tap RFID badge
              </p>
            </div>

            {/* PIN Dots Indicator or Lockout Warning */}
            {lockoutSeconds > 0 ? (
              <div className="py-2 px-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-center space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider">Too many failed attempts</div>
                <div className="text-sm font-mono font-black">
                  Locked out for {lockoutSeconds}s
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4 py-2">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`h-4 w-4 rounded-full border-2 transition-all duration-150 ${
                      pin.length > idx
                        ? "bg-primary border-primary scale-110 shadow-xs"
                        : "border-muted-foreground/40 bg-muted/30"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Numeric Keypad Grid with Apple-grade press physics */}
            <div className={`grid grid-cols-3 gap-3 w-full max-w-[240px] ${lockoutSeconds > 0 ? "opacity-40 pointer-events-none" : ""}`}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="h-14 rounded-2xl bg-muted/40 hover:bg-muted/70 active:scale-[0.94] text-lg font-bold text-foreground transition-[transform,background-color,border-color] duration-100 ease-out flex items-center justify-center border border-border/60 shadow-2xs"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPin("")}
                className="h-14 rounded-2xl bg-muted/20 hover:bg-muted/50 text-xs font-semibold text-muted-foreground active:scale-[0.94] transition-[transform,background-color,border-color] duration-100 ease-out flex items-center justify-center border border-border/40"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleDigit("0")}
                className="h-14 rounded-2xl bg-muted/40 hover:bg-muted/70 active:scale-[0.94] text-lg font-bold text-foreground transition-[transform,background-color,border-color] duration-100 ease-out flex items-center justify-center border border-border/60 shadow-2xs"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                className="h-14 rounded-2xl bg-muted/20 hover:bg-muted/50 text-xs font-semibold text-muted-foreground active:scale-[0.94] transition-[transform,background-color,border-color] duration-100 ease-out flex items-center justify-center border border-border/40"
              >
                ⌫
              </button>
            </div>

            {/* Demo Operator Fast-Access Chips */}
            <div className="w-full pt-4 border-t border-border/70 space-y-2">
              <div className="text-[10px] uppercase font-bold text-muted-foreground text-center tracking-wider flex items-center justify-center gap-1.5">
                <Radio className="h-3 w-3 text-primary" /> Simulate RFID Badge Tap
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs max-h-48 overflow-y-auto pr-0.5">
                {roster.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => handleSimulateRfid(op)}
                    className="p-2.5 rounded-xl border border-border/70 bg-muted/30 hover:bg-muted/70 text-left transition-[background-color,border-color] duration-100 ease-out flex flex-col group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-foreground truncate group-hover:text-primary transition-colors text-[11px]">
                        {op.name}
                      </span>
                      {op.badgeId === "ADM-GLOBAL" ? (
                        <span className="text-[9px] font-black uppercase px-1 py-0 rounded bg-purple-500/10 text-purple-600 border border-purple-500/20 shrink-0">
                          Super
                        </span>
                      ) : op.badgeId === "ADM-MFG" ? (
                        <span className="text-[9px] font-bold uppercase px-1 py-0 rounded bg-blue-500/10 text-blue-600 border border-blue-500/20 shrink-0">
                          Plant
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground font-mono mt-0.5">
                      <span className="font-semibold">ID: {op.badgeId}</span>
                      <span className="capitalize text-foreground/80">{op.role}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
