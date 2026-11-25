"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TerminalOperator } from "@/types/mesh-terminal";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { ShiftTimerStore, DEFAULT_TIMER_STATE, ShiftTimerState } from "@/lib/timer-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Scan,
  UserCheck,
  Clock,
  ShieldCheck,
  Lock,
  MessageSquare,
  PanelLeft,
  Play,
  Pause,
  HelpCircle,
  X,
  ChevronDown,
  KeyRound,
  Shield,
} from "lucide-react";

export function MeshHeader() {
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[3]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [timerState, setTimerState] = useState<ShiftTimerState>(DEFAULT_TIMER_STATE);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [roster, setRoster] = useState<TerminalOperator[]>(defaultBaseOperators);

  useEffect(() => {
    setMounted(true);
    setTimerState({ ...ShiftTimerStore.getState() });

    const unsubTimer = ShiftTimerStore.subscribe(() => {
      setTimerState({ ...ShiftTimerStore.getState() });
    });
    return () => unsubTimer();
  }, []);

  useEffect(() => {
    const syncOp = () => {
      setOperator(OperatorStore.getActiveOperator());
      setRoster(OperatorStore.getRoster());
    };
    syncOp();
    const unsubOp = OperatorStore.subscribe(syncOp);

    try {
      const savedCol = localStorage.getItem("mesh_sidebar_collapsed");
      if (savedCol === "true") setIsSidebarCollapsed(true);
    } catch (e) {
      // ignore
    }

    const handler = (e: any) => {
      if (e.detail) setOperator(e.detail);
    };

    const sidebarHandler = (e: any) => {
      if (e.detail && typeof e.detail.isCollapsed === "boolean") {
        setIsSidebarCollapsed((curr) => (curr === e.detail.isCollapsed ? curr : e.detail.isCollapsed));
      }
    };

    window.addEventListener("mesh-operator-changed", handler);
    window.addEventListener("mesh-sidebar-toggle", sidebarHandler);

    return () => {
      unsubOp();
      window.removeEventListener("mesh-operator-changed", handler);
      window.removeEventListener("mesh-sidebar-toggle", sidebarHandler);
    };
  }, []);

  const handleToggleSidebar = () => {
    const next = !isSidebarCollapsed;
    setIsSidebarCollapsed(next);
    try {
      localStorage.setItem("mesh_sidebar_collapsed", next ? "true" : "false");
    } catch (e) {
      // ignore
    }
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("mesh-sidebar-toggle", { detail: { isCollapsed: next } }));
    }, 0);
  };

  const handleLockKiosk = () => {
    setIsUserModalOpen(false);
    setTimeout(() => {
      window.dispatchEvent(new Event("mesh-lock-kiosk"));
    }, 50);
  };

  const handleSelectOperator = (selectedOp: TerminalOperator) => {
    OperatorStore.setActiveOperator(selectedOp);
    setOperator(selectedOp);
    setIsUserModalOpen(false);
  };

  return (
    <header className="h-16 border-b border-border/80 bg-card/60 backdrop-blur-md px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 transition-colors select-none">
      {/* Sidebar Toggle & Spotlight Command Palette Search */}
      <div className="flex items-center gap-2 w-96">
        <button
          onClick={handleToggleSidebar}
          className="h-9 w-9 rounded-lg border border-border/70 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors active:scale-[0.95] shrink-0"
          title="Toggle Navigation Sidebar (Ctrl+B)"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <button
          onClick={() => window.dispatchEvent(new Event("mesh-open-command-palette"))}
          className="relative w-full h-9 px-3 rounded-lg border border-border/80 bg-background/90 hover:bg-muted/40 transition-colors flex items-center justify-between text-xs text-muted-foreground"
          title="Search or Jump Anywhere (Ctrl+K)"
        >
          <div className="flex items-center gap-2 truncate">
            <Scan className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">Search commands or scan...</span>
          </div>
          <kbd className="hidden sm:inline-flex text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted/80 text-muted-foreground border border-border/60">
            ⌘K
          </kbd>
        </button>

        <button
          onClick={() => window.dispatchEvent(new Event("mesh-open-shortcuts-dialog"))}
          className="h-9 w-9 rounded-lg border border-border/70 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors active:scale-[0.95] shrink-0"
          title="Keyboard Hotkeys (?)"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </div>

      {/* Middle Status Indicators */}
      <div className="hidden lg:flex items-center gap-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <span className="font-medium text-foreground">Shift 1 (07:00 – 15:30)</span>
        </div>
        <div className="h-4 w-px bg-border/80" />
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span className="font-medium text-foreground">ISO 13485:2016 Compliant</span>
        </div>
        <div className="h-4 w-px bg-border/80" />
        <Badge variant="outline" className="text-xs bg-background/70 px-2.5 py-0.5 rounded-full font-medium">
          Unit 1: Implants & CNC
        </Badge>
        <div className="h-4 w-px bg-border/80" />
        <Link
          href="/chat"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border/80 hover:bg-muted/70 text-xs text-muted-foreground hover:text-foreground transition-colors active:scale-[0.97]"
          title="Team Chat & Agent Actions"
        >
          <MessageSquare className="h-3.5 w-3.5 text-primary" />
          <span className="font-semibold text-foreground">Chat</span>
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse" />
        </Link>
      </div>

      {/* Live Gauzy Active Time Tracker & Operator Context */}
      <div className="flex items-center gap-3">
        {/* Active Web Timer Widget */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-background/90 border border-border/80 shadow-2xs font-mono text-xs">
          <button
            onClick={() => ShiftTimerStore.toggleTimer()}
            className={`relative h-7 w-7 rounded-lg flex items-center justify-center transition-colors after:absolute after:-inset-2 after:content-[''] ${
              (mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning)
                ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
                : "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
            }`}
            title={(mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning) ? "Pause Active Timer (Alt+T)" : "Start Active Timer (Alt+T)"}
          >
            {(mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning) ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
          </button>

          <Link
            href="/timesheets"
            className="flex items-center gap-1.5 hover:text-primary transition-colors"
            title="Open Operator Timesheets & Rate Cards"
          >
            <span className={`h-2 w-2 rounded-full ${(mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning) ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"}`} />
            <span className="font-bold text-foreground tabular-nums text-xs" suppressHydrationWarning>
              {mounted ? ShiftTimerStore.formatTimer(timerState.elapsedSeconds) : ShiftTimerStore.formatTimer(DEFAULT_TIMER_STATE.elapsedSeconds)}
            </span>
            <span className="text-[10px] text-muted-foreground font-sans hidden md:inline truncate max-w-28" suppressHydrationWarning>
              {mounted ? timerState.currentRuncard : DEFAULT_TIMER_STATE.currentRuncard}
            </span>
          </Link>
        </div>

        {/* Active Kiosk Operator Context Button */}
        <button
          onClick={() => setIsUserModalOpen(true)}
          className="flex items-center gap-2.5 bg-muted/40 hover:bg-muted/70 px-3 py-1.5 rounded-xl border border-border/70 text-xs shadow-2xs transition-colors cursor-pointer group active:scale-[0.98] text-left"
          title="Click to Switch User Profile"
        >
          <div className="h-7 w-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            <UserCheck className="h-3.5 w-3.5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-foreground text-xs leading-none group-hover:text-primary transition-colors" suppressHydrationWarning>
                {operator.name}
              </span>
              <Badge
                variant="outline"
                className="text-[9px] uppercase font-mono px-1.5 py-0 leading-tight bg-muted/60 text-muted-foreground border-border/80 font-semibold"
                suppressHydrationWarning
              >
                {operator.role}
              </Badge>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono mt-0.5 tabular-nums" suppressHydrationWarning>
              Badge: {operator.badgeId}
            </span>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-transform ml-0.5" />
        </button>

        {/* Switch User Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsUserModalOpen(true)}
          className="h-9 px-2.5 text-xs gap-1.5 border-border/80 hover:bg-muted/70 text-muted-foreground hover:text-foreground active:scale-[0.97]"
          title="Switch User Profile or Lock Screen"
        >
          <Lock className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Switch User</span>
        </Button>
      </div>

      {/* Operator Switcher Dialog Modal */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-card border border-border p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/70">
              <div className="flex items-center gap-2 text-foreground font-bold text-sm">
                <UserCheck className="h-4 w-4 text-primary" />
                <span>Switch Active Operator Profile</span>
              </div>
              <button
                onClick={() => setIsUserModalOpen(false)}
                className="h-7 w-7 rounded-lg border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Select an operator profile below to switch roles and permissions instantly:
            </p>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {roster.map((op) => {
                const isCurrent = op.id === operator.id || op.badgeId === operator.badgeId;
                const isAllAccessAdmin = op.badgeId === "ADM-GLOBAL";
                const isPlantAdmin = op.badgeId === "ADM-MFG";

                return (
                  <button
                    key={op.id}
                    onClick={() => handleSelectOperator(op)}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-colors active:scale-[0.98] ${
                      isCurrent
                        ? "border-primary bg-primary/10 shadow-xs ring-1 ring-primary/30"
                        : "border-border/70 hover:bg-muted/50 hover:border-border"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-foreground">{op.name}</span>
                        <Badge
                          variant={op.role === "admin" ? "default" : op.role === "supervisor" ? "secondary" : "outline"}
                          className="text-[9px] uppercase font-mono px-1.5 py-0"
                        >
                          {op.role}
                        </Badge>
                        {isPlantAdmin && (
                          <Badge variant="outline" className="text-[9px] bg-blue-500/10 text-blue-600 border-blue-500/20 px-1 py-0">
                            Manufacturing Only
                          </Badge>
                        )}
                        {isAllAccessAdmin && (
                          <Badge variant="outline" className="text-[9px] bg-purple-500/10 text-purple-600 border-purple-500/20 px-1 py-0">
                            All Sectors
                          </Badge>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono flex items-center gap-3">
                        <span>Badge: {op.badgeId}</span>
                        {op.pin && <span>PIN: {op.pin}</span>}
                      </div>
                    </div>
                    {isCurrent ? (
                      <Badge variant="default" className="text-[10px] shrink-0">
                        Active
                      </Badge>
                    ) : (
                      <span className="text-[11px] text-primary font-semibold shrink-0">
                        Select &rarr;
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-border/70 flex items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLockKiosk}
                className="text-xs gap-1.5 border-border/80 text-muted-foreground hover:text-foreground"
                title="Lock Kiosk terminal with 4-digit PIN verification"
              >
                <KeyRound className="h-3.5 w-3.5 text-primary" />
                <span>Lock Kiosk Screen (PIN)</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsUserModalOpen(false)}
                className="text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
