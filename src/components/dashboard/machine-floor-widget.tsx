"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Machine } from "@/types/mesh";
import { TerminalOperator } from "@/types/mesh-terminal";
import { MeshStore } from "@/lib/mesh-store";
import {
  Cpu,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Filter,
  UserCheck,
  Zap,
} from "lucide-react";

interface MachineFloorWidgetProps {
  operator: TerminalOperator;
}

export function MachineFloorWidget({ operator }: MachineFloorWidgetProps) {
  const [machines, setMachines] = useState<Machine[]>(MeshStore.getMachines());
  const [filterType, setFilterType] = useState<string>("all");

  useEffect(() => {
    setMachines(MeshStore.getMachines());
    const unsub = MeshStore.subscribe(() => {
      setMachines(MeshStore.getMachines());
    });
    return unsub;
  }, []);

  const isOperator = operator.role === "operator";
  const boundList = operator.boundMachines || [];

  // For operators: filter strictly to their bound machines
  // For supervisor / admin / HOD: show all machines, with filter chips
  const visibleMachines = machines.filter((m) => {
    if (isOperator) {
      if (boundList.length === 0) return true;
      return boundList.some((b) => m.id === b || m.code.toLowerCase().includes(b.toLowerCase()));
    }
    if (filterType === "all") return true;
    return (m.category || "").toLowerCase().includes(filterType.toLowerCase());
  });

  const runningCount = machines.filter((m) => m.status === "running").length;
  const maintenanceCount = machines.filter((m) => m.status === "maintenance").length;

  return (
    <Card className="rounded-2xl border border-border/80 bg-card/80 shadow-xs taste-card overflow-hidden">
      <CardHeader className="p-4 pb-3 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-bold text-foreground">
                {isOperator ? "My Assigned Station Line Fleet" : "Facility Machine Fleet Telemetry"}
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono bg-background">
                {isOperator ? `${visibleMachines.length} Assigned` : `${runningCount} / ${machines.length} Active`}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              {isOperator
                ? `Stations bound to ${operator.name} (${operator.badgeId})`
                : "Live telemetry across 5-Axis VMC, Swiss SR-20R, and Wire EDM stations"}
            </CardDescription>
          </div>
        </div>

        {/* Filter Controls for Supervisor / HOD */}
        {!isOperator && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {["all", "cnc", "edm", "lathe"].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-medium uppercase font-mono transition-colors ${
                  filterType === type
                    ? "bg-primary text-primary-foreground font-bold shadow-2xs"
                    : "bg-muted/40 text-muted-foreground hover:bg-muted/70 hover:text-foreground border border-border/60"
                }`}
              >
                {type}
              </button>
            ))}
            <Link href="/production">
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-border/80">
                <span>Fleet Kiosk</span>
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-4 pt-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleMachines.map((m) => {
            const isRunning = m.status === "running";
            const isMaintenance = m.status === "maintenance";

            return (
              <div
                key={m.id}
                className="p-3 rounded-xl border border-border/70 bg-muted/20 hover:bg-muted/40 transition-all flex flex-col justify-between gap-2.5 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full shrink-0 ${
                          isRunning
                            ? "bg-emerald-500 animate-pulse"
                            : isMaintenance
                            ? "bg-rose-500"
                            : "bg-amber-400"
                        }`}
                      />
                      <span className="font-bold text-xs text-foreground font-mono truncate">
                        {m.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate mt-0.5 font-medium">
                      {m.name}
                    </div>
                  </div>

                  <Badge
                    variant="outline"
                    className={`text-[9px] uppercase font-mono px-1.5 py-0 shrink-0 font-bold ${
                      isRunning
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                        : isMaintenance
                        ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                        : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                    }`}
                  >
                    {m.status}
                  </Badge>
                </div>

                {/* Telemetry & Assigned Operator Context */}
                <div className="grid grid-cols-2 gap-1 text-[10px] text-muted-foreground pt-1 border-t border-border/50">
                  <div>
                    <span className="opacity-70">Active Job:</span>{" "}
                    <span className="font-semibold text-foreground font-mono truncate block">
                      {m.activeRuncardId || "Idle / Setup"}
                    </span>
                  </div>
                  <div>
                    <span className="opacity-70">Operator:</span>{" "}
                    <span className="font-semibold text-foreground truncate block">
                      {m.currentOperator || (isOperator ? operator.name : "Unassigned")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/40">
                  <span className="font-mono truncate">
                    Bay: <strong className="text-foreground">{m.bayLocation || "Shopfloor"}</strong>
                  </span>
                  <Link
                    href={`/production`}
                    className="text-primary hover:underline font-semibold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform shrink-0"
                  >
                    Inspect <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
