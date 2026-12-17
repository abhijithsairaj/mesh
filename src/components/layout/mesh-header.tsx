"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TerminalOperator } from "@/types/mesh-terminal";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { ShiftTimerStore, DEFAULT_TIMER_STATE, ShiftTimerState } from "@/lib/timer-store";
import { useCompanyProfile } from "@/lib/company-profile-store";
import { ProfileSwitcherModal } from "./profile-switcher-modal";
import { Badge } from "@/components/ui/badge";
import {
  Scan,
  MessageSquare,
  PanelLeft,
  Play,
  Pause,
  HelpCircle,
  ChevronDown,
  Building2,
} from "lucide-react";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function MeshHeader() {
  const companyProfile = useCompanyProfile();
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[3]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [timerState, setTimerState] = useState<ShiftTimerState>(DEFAULT_TIMER_STATE);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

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
    };
    syncOp();
    const unsubOp = OperatorStore.subscribe(syncOp);

    try {
      const savedCol = localStorage.getItem("mesh_sidebar_collapsed");
      if (savedCol === "true") setIsSidebarCollapsed(true);
    } catch {
      // ignore
    }

    const handler = (e: CustomEvent<TerminalOperator>) => {
      if (e.detail) setOperator(e.detail);
    };

    const sidebarHandler = (e: CustomEvent<{ isCollapsed?: boolean }>) => {
      if (e.detail && typeof e.detail.isCollapsed === "boolean") {
        setIsSidebarCollapsed((curr) =>
          curr === e.detail.isCollapsed ? curr : Boolean(e.detail.isCollapsed)
        );
      }
    };

    const openSwitcherHandler = () => setIsUserModalOpen(true);

    window.addEventListener("mesh-operator-changed", handler as EventListener);
    window.addEventListener("mesh-sidebar-toggle", sidebarHandler as EventListener);
    window.addEventListener("mesh-open-profile-switcher", openSwitcherHandler);

    return () => {
      unsubOp();
      window.removeEventListener("mesh-operator-changed", handler as EventListener);
      window.removeEventListener("mesh-sidebar-toggle", sidebarHandler as EventListener);
      window.removeEventListener("mesh-open-profile-switcher", openSwitcherHandler);
    };
  }, []);

  const handleToggleSidebar = () => {
    const next = !isSidebarCollapsed;
    setIsSidebarCollapsed(next);
    try {
      localStorage.setItem("mesh_sidebar_collapsed", next ? "true" : "false");
    } catch {
      // ignore
    }
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("mesh-sidebar-toggle", { detail: { isCollapsed: next } }));
    }, 0);
  };

  const timerRunning = mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning;
  const elapsedSeconds = mounted ? timerState.elapsedSeconds : DEFAULT_TIMER_STATE.elapsedSeconds;

  return (
    <header className="h-14 border-b border-border/70 bg-card/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30 select-none">
      {/* Left Cluster: Sidebar Toggle, Command Search & Workspace Unit */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1 max-w-lg">
        <button
          type="button"
          onClick={handleToggleSidebar}
          className="h-8 w-8 rounded-lg border border-border/70 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors active:scale-[0.95] shrink-0"
          title="Toggle Navigation Sidebar (Ctrl+B)"
          aria-label="Toggle Navigation Sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("mesh-open-command-palette"))}
          className="h-8 flex-1 max-w-[260px] min-w-[120px] px-2.5 rounded-lg border border-border/70 bg-background/80 hover:bg-muted/40 transition-colors flex items-center justify-between gap-2 text-xs text-muted-foreground"
          title="Search or Jump Anywhere (Ctrl+K)"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Scan className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">Search or jump...</span>
          </div>
          <kbd className="hidden sm:inline-flex text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted/80 text-muted-foreground border border-border/60 shrink-0">
            ⌘K
          </kbd>
        </button>

        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted/40 border border-border/60 text-[11px] text-muted-foreground max-w-[200px] min-w-0">
          <Building2 className="h-3 w-3 text-primary shrink-0" />
          <span className="truncate font-medium" suppressHydrationWarning>
            {companyProfile.facilityUnit}
          </span>
        </div>
      </div>

      {/* Right Cluster: Timer, Quick Utilities & Single Always-Visible Profile Switcher */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Compact Shift Timer Pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-background/80 border border-border/70 font-mono text-xs shrink-0">
          <button
            type="button"
            onClick={() => ShiftTimerStore.toggleTimer()}
            className={`h-6 w-6 rounded-md flex items-center justify-center transition-colors active:scale-[0.95] ${
              timerRunning
                ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
                : "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
            }`}
            title={timerRunning ? "Pause Active Timer (Alt+T)" : "Start Active Timer (Alt+T)"}
          >
            {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
          </button>

          <Link
            href="/timesheets"
            className="flex items-center gap-1.5 pr-1 hover:text-primary transition-colors"
            title="Open Operator Timesheets"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                timerRunning ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground"
              }`}
            />
            <span className="font-semibold text-foreground tabular-nums text-xs" suppressHydrationWarning>
              {ShiftTimerStore.formatTimer(elapsedSeconds)}
            </span>
          </Link>
        </div>

        {/* Team Chat Icon Link */}
        <Link
          href="/chat"
          className="relative h-8 w-8 rounded-lg border border-border/70 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors active:scale-[0.95] shrink-0"
          title="Team Chat & Channels"
          aria-label="Team Chat"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-cyan-500" />
        </Link>

        {/* Keyboard Shortcuts Help */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("mesh-open-shortcuts-dialog"))}
          className="hidden md:flex h-8 w-8 rounded-lg border border-border/70 items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors active:scale-[0.95] shrink-0"
          title="Keyboard Hotkeys (?)"
          aria-label="Keyboard Hotkeys"
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        {/* Always-Visible Compact Profile Switcher */}
        <button
          type="button"
          onClick={() => setIsUserModalOpen(true)}
          className="flex items-center gap-2 bg-background/90 hover:bg-muted/60 pl-1.5 pr-2.5 py-1 rounded-lg border border-border/80 text-xs shadow-2xs transition-colors cursor-pointer group active:scale-[0.98] shrink-0"
          title={`Signed in as ${operator.name} (${operator.badgeId}) — Click to Switch User (PIN)`}
        >
          <div className="h-6 w-6 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold text-[10px] shrink-0">
            <span suppressHydrationWarning>{getInitials(operator.name)}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="font-semibold text-foreground text-xs max-w-[110px] sm:max-w-[140px] truncate group-hover:text-primary transition-colors"
              suppressHydrationWarning
            >
              {operator.name}
            </span>
            <Badge
              variant="outline"
              className="hidden md:inline-flex text-[9px] uppercase font-mono px-1.5 py-0 leading-tight bg-muted/50 text-muted-foreground border-border/70 font-semibold shrink-0"
              suppressHydrationWarning
            >
              {operator.role}
            </Badge>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
        </button>
      </div>

      {/* Unified PIN-Protected Profile Switcher */}
      <ProfileSwitcherModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        currentOperator={operator}
        onAuthenticated={(verified) => setOperator(verified)}
      />
    </header>
  );
}
