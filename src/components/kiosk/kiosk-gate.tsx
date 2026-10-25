"use client";

import { useState, useEffect } from "react";
import { TerminalOperator, Archetype } from "@/types/mesh-terminal";
import { initialOperators } from "@/lib/terminal-mock-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Lock,
  Unlock,
  Radio,
  UserCheck,
  Building2,
  Calendar,
  Shirt,
  Coffee,
  Check,
  Layers,
  KeyRound,
  RotateCcw,
} from "lucide-react";

interface KioskGateProps {
  children: React.ReactNode;
}

export function KioskGate({ children }: KioskGateProps) {
  const [operator, setOperator] = useState<TerminalOperator | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [pin, setPin] = useState("");
  const [errorShake, setErrorShake] = useState(false);
  const [showWorkspaceSetup, setShowWorkspaceSetup] = useState(false);
  const [activeArchetypes, setActiveArchetypes] = useState<Archetype[]>([
    "manufacturing",
    "events",
    "apparel",
    "hospitality",
  ]);

  // Load session from storage on mount
  useEffect(() => {
    try {
      const savedOp = localStorage.getItem("mesh_active_operator");
      if (savedOp) {
        setOperator(JSON.parse(savedOp));
        setIsLocked(false);
      } else {
        // Default to logged-in demo operator so users aren't blocked, but allow locking
        setOperator(initialOperators[0]);
      }

      const savedArch = localStorage.getItem("mesh_active_archetypes");
      if (savedArch) {
        setActiveArchetypes(JSON.parse(savedArch));
      }
    } catch (e) {
      setOperator(initialOperators[0]);
    }
  }, []);

  // Listen for hardware keypad numbers
  useEffect(() => {
    if (!isLocked) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        handleBackspace();
      } else if (e.key === "Escape") {
        setPin("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLocked, pin]);

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const verifyPin = (enteredPin: string) => {
    const matched = initialOperators.find((op) => op.pin === enteredPin);
    if (matched) {
      setOperator(matched);
      setIsLocked(false);
      setPin("");
      localStorage.setItem("mesh_active_operator", JSON.stringify(matched));
      window.dispatchEvent(new CustomEvent("mesh-operator-changed", { detail: matched }));
    } else {
      setErrorShake(true);
      setTimeout(() => {
        setErrorShake(false);
        setPin("");
      }, 600);
    }
  };

  const handleSimulateRfid = (op: TerminalOperator) => {
    setOperator(op);
    setIsLocked(false);
    setPin("");
    localStorage.setItem("mesh_active_operator", JSON.stringify(op));
    window.dispatchEvent(new CustomEvent("mesh-operator-changed", { detail: op }));
  };

  const toggleArchetype = (arch: Archetype) => {
    let next: Archetype[];
    if (activeArchetypes.includes(arch)) {
      if (activeArchetypes.length === 1) return; // keep at least one
      next = activeArchetypes.filter((a) => a !== arch);
    } else {
      next = [...activeArchetypes, arch];
    }
    setActiveArchetypes(next);
    localStorage.setItem("mesh_active_archetypes", JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("mesh-archetypes-changed", { detail: next }));
  };

  const handleLock = () => {
    setIsLocked(true);
    setPin("");
  };

  return (
    <>
      {/* Top Banner showing Kiosk Terminal Status & Quick Controls */}
      <div className="bg-muted/70 border-b border-border/80 px-6 py-2 text-xs flex flex-wrap items-center justify-between gap-3 select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-foreground">
            <Radio className="h-3.5 w-3.5 text-primary animate-pulse" />
            <span>MESH Kiosk Terminal</span>
          </div>
          <span className="text-muted-foreground">•</span>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Logged in:</span>
            <Badge variant="outline" className="font-semibold bg-background gap-1 text-[11px]">
              <UserCheck className="h-3 w-3 text-emerald-600" />
              {operator?.name || "Unassigned"} ({operator?.badgeId || "---"})
            </Badge>
            <Badge variant="outline" className="capitalize text-[10px] font-mono">
              {operator?.role || "guest"}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Archetype Badges */}
          <div className="hidden sm:flex items-center gap-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground mr-1">Archetypes:</span>
            {activeArchetypes.map((a) => (
              <Badge key={a} variant="outline" className="capitalize text-[10px] bg-background">
                {a}
              </Badge>
            ))}
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowWorkspaceSetup(true)}
            className="h-7 text-[11px] gap-1 px-2 text-muted-foreground hover:text-foreground"
          >
            <Layers className="h-3 w-3" /> Archetypes
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleLock}
            className="h-7 text-[11px] gap-1 px-2 border-border/80 hover:bg-muted"
          >
            <Lock className="h-3 w-3" /> Lock Kiosk (PIN)
          </Button>
        </div>
      </div>

      {/* Main App Content */}
      {children}

      {/* KioskGate 4-Digit PIN Keypad Overlay */}
      {isLocked && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div
            className={`bg-card border border-border/90 rounded-3xl p-8 max-w-sm w-full shadow-2xl flex flex-col items-center space-y-6 transition-transform ${
              errorShake ? "animate-shake border-destructive ring-2 ring-destructive/40" : ""
            }`}
          >
            <div className="text-center space-y-1">
              <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3 shadow-inner">
                <KeyRound className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-black tracking-tight text-foreground">
                Kiosk Gate Authorization
              </h2>
              <p className="text-xs text-muted-foreground">
                Enter your 4-digit operator PIN or tap RFID badge
              </p>
            </div>

            {/* PIN Dots Indicator */}
            <div className="flex items-center gap-4 py-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`h-4 w-4 rounded-full border-2 transition-all ${
                    pin.length > idx
                      ? "bg-primary border-primary scale-110 shadow-xs"
                      : "border-muted-foreground/40 bg-muted/30"
                  }`}
                />
              ))}
            </div>

            {/* Numeric Keypad Grid */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-[240px]">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleDigit(digit)}
                  className="h-14 rounded-2xl bg-muted/50 hover:bg-muted active:scale-95 text-lg font-bold text-foreground transition-all flex items-center justify-center border border-border/60 shadow-2xs"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPin("")}
                className="h-14 rounded-2xl bg-muted/30 hover:bg-muted text-xs font-semibold text-muted-foreground active:scale-95 transition-all flex items-center justify-center border border-border/40"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handleDigit("0")}
                className="h-14 rounded-2xl bg-muted/50 hover:bg-muted active:scale-95 text-lg font-bold text-foreground transition-all flex items-center justify-center border border-border/60 shadow-2xs"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                className="h-14 rounded-2xl bg-muted/30 hover:bg-muted text-xs font-semibold text-muted-foreground active:scale-95 transition-all flex items-center justify-center border border-border/40"
              >
                ⌫
              </button>
            </div>

            {/* Demo Operator Fast-Access Chips */}
            <div className="w-full pt-4 border-t border-border/70 space-y-2">
              <div className="text-[10px] uppercase font-bold text-muted-foreground text-center tracking-wider">
                Simulate RFID Badge Tap
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {initialOperators.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => handleSimulateRfid(op)}
                    className="p-2 rounded-xl border border-border/70 bg-muted/30 hover:bg-muted/70 text-left transition-colors flex flex-col"
                  >
                    <span className="font-semibold text-foreground truncate">{op.name}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      PIN: {op.pin} ({op.badgeId})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Archetype Configuration Modal */}
      {showWorkspaceSetup && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border/80">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                <h3 className="text-base font-bold text-foreground">Workspace Archetype Setup</h3>
              </div>
              <button
                onClick={() => setShowWorkspaceSetup(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Select which operational archetypes are active on this terminal. The navigation strand router dynamically adjusts to your selections:
            </p>

            <div className="space-y-2.5">
              {[
                {
                  id: "manufacturing" as Archetype,
                  title: "Manufacturing Pod",
                  desc: "Machining, CNC Swiss, 5-Axis VMC, Cleanroom, QC, LOTO, ECN",
                  icon: Building2,
                },
                {
                  id: "events" as Archetype,
                  title: "Events Pod",
                  desc: "Run of show cues, live cue advancement, roster check-in, vendor routing, budget",
                  icon: Calendar,
                },
                {
                  id: "apparel" as Archetype,
                  title: "Apparel Pod",
                  desc: "Tech packs, CMT tracking, costing BOM engine, creator portal, sample requests",
                  icon: Shirt,
                },
                {
                  id: "hospitality" as Archetype,
                  title: "Hospitality Pod",
                  desc: "Point of sale (POS), auto stock depletion, par levels, shift handoff, checklists",
                  icon: Coffee,
                },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = activeArchetypes.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleArchetype(item.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? "border-primary bg-primary/5 text-foreground shadow-xs"
                        : "border-border/80 bg-muted/20 text-muted-foreground hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-foreground">{item.title}</div>
                        <div className="text-[11px] text-muted-foreground leading-tight mt-0.5">{item.desc}</div>
                      </div>
                    </div>
                    <div
                      className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-border/80"
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-3 border-t border-border/80">
              <Button
                size="sm"
                onClick={() => setShowWorkspaceSetup(false)}
                className="text-xs font-semibold"
              >
                Save & Apply Archetypes
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
