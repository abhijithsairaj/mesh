"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MeshSidebar } from "./mesh-sidebar";
import { MeshHeader } from "./mesh-header";
import { MeshCommandPalette } from "./mesh-command-palette";
import { MeshShortcutsDialog } from "./mesh-shortcuts-dialog";
import { KioskActionBar } from "@/components/kiosk/kiosk-action-bar";
import { TerminalOperator } from "@/types/mesh-terminal";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { isRouteAllowed, getRouteTitle } from "@/lib/rbac";
import { MeshStore } from "@/lib/mesh-store";
import { ShiftTimerStore } from "@/lib/timer-store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, ArrowLeft, KeyRound } from "lucide-react";

interface MeshShellProps {
  children: React.ReactNode;
}

export function MeshShell({ children }: MeshShellProps) {
  const pathname = usePathname();
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[3]);

  useEffect(() => {
    MeshStore.initRealtime();

    const syncOp = () => {
      setOperator(OperatorStore.getActiveOperator());
    };
    syncOp();
    const unsubOp = OperatorStore.subscribe(syncOp);

    const handler = (e: any) => {
      if (e.detail) setOperator(e.detail);
    };

    const keyHandler = (e: KeyboardEvent) => {
      if (e.altKey) {
        const k = e.key.toLowerCase();
        if (k === "t") {
          e.preventDefault();
          ShiftTimerStore.toggleTimer();
        } else if (k === "k") {
          e.preventDefault();
          window.dispatchEvent(new Event("mesh-lock-kiosk"));
        } else if (k === "d") {
          e.preventDefault();
          window.location.href = "/dashboard";
        } else if (k === "p") {
          e.preventDefault();
          window.location.href = "/production";
        } else if (k === "o") {
          e.preventDefault();
          window.location.href = "/orders";
        }
      }
    };

    window.addEventListener("mesh-operator-changed", handler);
    window.addEventListener("keydown", keyHandler);
    return () => {
      unsubOp();
      window.removeEventListener("mesh-operator-changed", handler);
      window.removeEventListener("keydown", keyHandler);
    };
  }, []);

  const allowed = isRouteAllowed(pathname, operator.role);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Primary Sidebar */}
      <MeshSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-muted/15">
        <MeshHeader />
        <main className="flex-1 p-8 lg:p-10 pb-24 overflow-y-auto max-w-[1600px] w-full mx-auto relative">
          {!allowed ? (
            <div className="max-w-md mx-auto my-24 p-8 rounded-3xl bg-card border border-border/90 shadow-xl text-center space-y-4 animate-in fade-in">
              <div className="h-14 w-14 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center mx-auto shadow-inner">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-black text-foreground tracking-tight">
                  Role Authorization Required
                </h2>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  The screen <strong>&ldquo;{getRouteTitle(pathname)}&rdquo;</strong> is restricted to Supervisor or Admin clearance.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-muted/40 border border-border/60 text-xs text-muted-foreground flex items-center justify-between">
                <span>Active Profile:</span>
                <span className="font-semibold text-foreground">
                  {operator.name} ({operator.role})
                </span>
              </div>

              <div className="pt-2 flex items-center justify-center gap-3">
                <Link href="/production">
                  <Button variant="outline" size="sm" className="text-xs gap-1.5">
                    <ArrowLeft className="h-3.5 w-3.5" /> Return to Floor Kiosk
                  </Button>
                </Link>
                <Button
                  size="sm"
                  onClick={() => window.dispatchEvent(new Event("mesh-lock-kiosk"))}
                  className="text-xs font-semibold gap-1.5 shadow-xs"
                >
                  <KeyRound className="h-3.5 w-3.5" /> Switch User (PIN)
                </Button>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
        {/* Unified Bottom Action Bar for Kiosk & Floor Drawers */}
        <KioskActionBar />
      </div>

      {/* Global Hotkey Overlays */}
      <MeshCommandPalette />
      <MeshShortcutsDialog />
    </div>
  );
}
