"use client";

import Link from "next/link";
import { Machine } from "@/types/mesh";
import { LOTORecord } from "@/types/mesh-terminal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  User,
  Activity,
  Timer,
  Zap,
  Droplets,
  Gauge,
  Calendar,
  SlidersHorizontal,
  ChevronRight,
  Lock,
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

interface MachineCardItemProps {
  machine: Machine;
  activeLoto?: LOTORecord;
  spindleLoad?: number;
  secondsRemaining: number;
  onOpenPanel: (machineId: string) => void;
  onOpenBrix: (machine: Machine) => void;
  onOpenSetupSheet: (machine: Machine) => void;
  onClearMaintenance: (machineId: string) => void;
  onToggleState: (machineId: string) => void;
}

export function MachineCardItem({
  machine,
  activeLoto,
  spindleLoad = 65,
  secondsRemaining,
  onOpenPanel,
  onOpenBrix,
  onOpenSetupSheet,
  onClearMaintenance,
  onToggleState,
}: MachineCardItemProps) {
  const isManual = ["manual_lathe", "geedee_lathe", "dro_milling", "grinding"].includes(
    machine.category
  );

  return (
    <Card
      className={`border transition-[border-color,background-color] duration-150 ease-out ${
        machine.status === "running"
          ? "border-emerald-500/40 bg-card"
          : machine.status === "setup"
          ? "border-amber-500/40 bg-card"
          : machine.status === "maintenance"
          ? "border-destructive/60 bg-destructive/5 ring-1 ring-destructive/30"
          : "border-border bg-card/60 opacity-90"
      }`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                {machine.code}
              </span>
              <Badge
                variant={
                  machine.status === "running"
                    ? "success"
                    : machine.status === "setup"
                    ? "warning"
                    : "outline"
                }
                className="capitalize text-[10px]"
              >
                {machine.status}
              </Badge>
            </div>
            <CardTitle className="text-sm font-semibold mt-1">
              {machine.name}
            </CardTitle>
            <CardDescription className="text-[11px]">
              {machine.bayLocation}
            </CardDescription>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-muted-foreground uppercase font-bold block">
              Category
            </span>
            <span className="text-[11px] font-medium text-foreground">
              {isManual ? "Manual / Toolroom" : "CNC & EDM Line"}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-2 text-xs">
        {/* Operator & Current Runcard */}
        <div className="p-2.5 bg-muted/40 rounded-lg space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-[11px] flex items-center gap-1">
              <User className="h-3 w-3" /> Operator:
            </span>
            <span className="font-semibold text-foreground">
              {machine.currentOperator || "No Operator Assigned"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-[11px] flex items-center gap-1">
              <Activity className="h-3 w-3" /> Active Runcard:
            </span>
            <span className="font-mono font-bold text-primary">
              {machine.activeRuncardId || "Idle / Awaiting Batch"}
            </span>
          </div>
        </div>

        {/* Dynamic Spindle Load & Cycle Remaining */}
        {machine.status === "running" && (
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Cycle In-Cut
              </span>
              <span className="font-mono tabular-nums text-foreground font-semibold flex items-center gap-1">
                <Timer className="h-3 w-3 text-muted-foreground" />
                {Math.floor(secondsRemaining / 60)}m {String(secondsRemaining % 60).padStart(2, "0")}s left
              </span>
            </div>

            {!isManual && (
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Zap className="h-2.5 w-2.5 text-amber-500" /> Spindle Load:
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      spindleLoad > 85 ? "text-destructive font-black" : "text-foreground"
                    }`}
                  >
                    {spindleLoad}%
                    {spindleLoad > 85 && " (High Load)"}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      spindleLoad > 85
                        ? "bg-destructive"
                        : spindleLoad > 75
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${spindleLoad}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Telemetry Grid */}
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          {machine.lastCoolantRefractometerBrix !== undefined && (
            <button
              type="button"
              onClick={() => onOpenBrix(machine)}
              className="p-2.5 bg-muted/30 hover:bg-muted/50 border border-border/60 rounded-lg flex items-center gap-2 text-left transition-colors cursor-pointer group active:scale-[0.98]"
            >
              <Droplets className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-[10px] text-muted-foreground flex justify-between">
                  <span>Coolant Brix</span>
                  <span className="text-[9px] text-primary font-semibold">Log</span>
                </div>
                <div className="font-bold text-foreground font-mono tabular-nums">
                  {machine.lastCoolantRefractometerBrix}%
                </div>
              </div>
            </button>
          )}

          {machine.lastDielectricResistivityMOhm !== undefined && (
            <div className="p-2.5 bg-muted/30 border border-border/60 rounded-lg flex items-center gap-2">
              <Gauge className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] text-muted-foreground">EDM Resistivity</div>
                <div className="font-bold text-foreground font-mono tabular-nums">
                  {machine.lastDielectricResistivityMOhm} MΩ·cm
                </div>
              </div>
            </div>
          )}

          <div className="p-2.5 bg-muted/30 border border-border/60 rounded-lg flex items-center gap-2 col-span-2">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <div>
              <div className="text-[10px] text-muted-foreground">Calibration Due</div>
              <div className="font-medium text-foreground">
                {machine.nextCalibrationDue} (Valid)
              </div>
            </div>
          </div>
        </div>

        {/* Quick Action to Open Machine Panel */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onOpenPanel(machine.id)}
          className="w-full h-8 text-xs font-semibold gap-1.5 border-primary/30 hover:bg-primary/5 hover:border-primary/60 text-primary active:scale-[0.98]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Open Station Terminal & OEE Log</span>
          <ChevronRight className="h-3.5 w-3.5 ml-auto opacity-70" />
        </Button>

        {/* Active LOTO Lockout Banner on Card */}
        {activeLoto && (
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 text-[11px] space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>OSHA LOTO Physical Isolation Active</span>
            </div>
            <p className="text-[10px] text-muted-foreground leading-tight">
              Tag: <span className="font-mono font-semibold text-rose-600">{activeLoto.lockoutNumber}</span> • Locked by {activeLoto.installedBy}: &ldquo;{activeLoto.reason}&rdquo;
            </p>
          </div>
        )}

        {/* Control Action Buttons */}
        <div className="flex items-center gap-2 pt-1 border-t border-border/70">
          {activeLoto ? (
            <div className="flex items-center justify-between w-full p-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-600 text-xs">
              <span className="text-[11px] font-semibold flex items-center gap-1">
                <Lock className="h-3 w-3 shrink-0" /> Safety Interlock Active
              </span>
              <Link href="/safety/loto">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-[10px] text-rose-600 hover:text-rose-700 hover:bg-rose-500/20 underline px-2"
                >
                  Release in LOTO Hub
                </Button>
              </Link>
            </div>
          ) : machine.status === "maintenance" ? (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onClearMaintenance(machine.id)}
              className="flex-1 gap-1.5 text-xs h-7.5 font-semibold shadow-xs active:scale-[0.97]"
            >
              <AlertTriangle className="h-3 w-3" /> Clear Fault & Resume
            </Button>
          ) : (
            <Button
              variant={machine.status === "running" ? "outline" : "default"}
              size="sm"
              onClick={() => onToggleState(machine.id)}
              className={`flex-1 gap-1.5 text-xs h-7.5 font-semibold active:scale-[0.97] ${
                machine.status === "running" ? "border-border/80 hover:bg-muted" : "shadow-xs"
              }`}
            >
              {machine.status === "running" ? (
                <>
                  <Pause className="h-3 w-3" /> Pause Station
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" /> Start Run
                </>
              )}
            </Button>
          )}
          {!activeLoto && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenSetupSheet(machine)}
              className="gap-1 text-xs h-7.5 text-muted-foreground hover:text-foreground active:scale-[0.97]"
            >
              <RotateCcw className="h-3 w-3" /> Setup Sheet
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
