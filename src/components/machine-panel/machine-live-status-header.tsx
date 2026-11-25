"use client";

import { useState } from "react";
import { Machine } from "@/types/mesh";
import { MachineRunCard, MachineLiveStatus } from "@/types/machine-panel";
import { TerminalOperator } from "@/types/mesh-terminal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Cpu,
  User,
  Clock,
  Activity,
  AlertTriangle,
  Play,
  Pause,
  Wrench,
  ShieldAlert,
  ChevronDown,
  Layers,
  Sparkles,
} from "lucide-react";

interface MachineLiveStatusHeaderProps {
  machine: Machine;
  allMachines: Machine[];
  onSelectMachine: (m: Machine) => void;
  activeRunCard: MachineRunCard | null;
  operator: TerminalOperator;
  onSwitchOperator: () => void;
  onOpenDowntime: () => void;
  onOpenQualityIssue: () => void;
  onToggleStatus: () => void;
}

export function MachineLiveStatusHeader({
  machine,
  allMachines,
  onSelectMachine,
  activeRunCard,
  operator,
  onSwitchOperator,
  onOpenDowntime,
  onOpenQualityIssue,
  onToggleStatus,
}: MachineLiveStatusHeaderProps) {
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  const status = (machine.status as MachineLiveStatus) || "idle";
  const isRunning = status === "running";
  const isMaintenance = status === "maintenance";
  const isHold = status === "quality_hold";

  // Calculate runcard progress
  const totalQty = activeRunCard?.runCardQty || 0;
  const previousShiftQty = activeRunCard?.previousShiftCompletedQty || 0;
  const confirmedQty = activeRunCard?.confirmedQty || 0;
  const balanceQty = activeRunCard?.balanceQty || Math.max(0, totalQty - previousShiftQty - confirmedQty);
  const totalCompleted = previousShiftQty + confirmedQty;
  const progressPercent = totalQty > 0 ? Math.min(100, Math.round((totalCompleted / totalQty) * 100)) : 0;

  return (
    <div className="rounded-2xl border border-border/80 bg-card/85 backdrop-blur-md shadow-sm p-4 space-y-3.5 select-none relative taste-card">
      {/* Top Row: Machine Selector & Live Status + Operator Context + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Machine Identifier & Status */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
              className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border border-border/80 hover:bg-muted/60 transition-colors text-left group active:scale-[0.98]"
              title="Click to Switch Active Machine Station"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0 shadow-inner">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-sm font-black text-foreground">
                    {machine.code}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-transform" />
                </div>
                <p className="text-[11px] text-muted-foreground truncate max-w-44 font-medium">
                  {machine.name}
                </p>
              </div>
            </button>

            {/* Dropdown Station Switcher */}
            {isSwitcherOpen && (
              <div className="absolute top-full left-0 mt-1.5 w-72 rounded-xl bg-card border border-border shadow-xl z-50 p-2 space-y-1 animate-in fade-in">
                <div className="px-2 py-1 text-[10px] uppercase font-bold text-muted-foreground">
                  Switch Machine Terminal
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                  {allMachines.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        onSelectMachine(m);
                        setIsSwitcherOpen(false);
                      }}
                      className={`w-full p-2 rounded-lg text-left text-xs flex items-center justify-between transition-colors ${
                        m.id === machine.id
                          ? "bg-primary text-primary-foreground font-bold shadow-xs"
                          : "hover:bg-muted/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div className="truncate">
                        <span className="font-mono font-bold mr-1.5">{m.code}</span>
                        <span className="opacity-80 text-[11px]">{m.name}</span>
                      </div>
                      <span className={`h-2 w-2 rounded-full shrink-0 ${
                        m.status === "running" ? "bg-emerald-400" : m.status === "maintenance" ? "bg-rose-500" : "bg-amber-400"
                      }`} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Machine Live Status Badge */}
          <button
            onClick={onToggleStatus}
            className="cursor-pointer active:scale-[0.96] transition-transform"
            title="Click to Toggle Machine Operational Status"
          >
            <Badge
              variant="outline"
              className={`px-3 py-1.5 text-xs font-bold uppercase font-mono tracking-wider flex items-center gap-1.5 ${
                isRunning
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                  : isMaintenance
                  ? "bg-rose-500/10 text-rose-600 border-rose-500/30 animate-pulse"
                  : isHold
                  ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                  : "bg-slate-500/10 text-slate-600 border-slate-500/30"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  isRunning
                    ? "bg-emerald-500 animate-ping"
                    : isMaintenance
                    ? "bg-rose-500"
                    : isHold
                    ? "bg-amber-500"
                    : "bg-slate-400"
                }`}
              />
              <span>{status.replace("_", " ")}</span>
            </Badge>
          </button>
        </div>

        {/* Current Operator & Shift Context */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-muted/40 border border-border/70 text-xs">
            <div className="h-7 w-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              <User className="h-3.5 w-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-foreground text-xs leading-none">
                  {operator.name}
                </span>
                <span className="text-[10px] text-muted-foreground font-mono">
                  ({operator.badgeId})
                </span>
              </div>
              <div className="text-[10px] text-muted-foreground flex items-center gap-2 mt-0.5">
                <span className="font-semibold text-primary">Shift 1 (07:00 – 15:30)</span>
                <span>·</span>
                <span className="font-mono" suppressHydrationWarning>{new Date().toISOString().substring(0, 10)}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Buttons */}
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenDowntime}
              className="h-8 text-xs gap-1 border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 active:scale-[0.97]"
              title="Log Stoppage or Downtime Event"
            >
              <Wrench className="h-3.5 w-3.5 text-amber-600" />
              <span className="hidden sm:inline">Log Downtime</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onOpenQualityIssue}
              className="h-8 text-xs gap-1 border-rose-500/30 text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 active:scale-[0.97]"
              title="Report Quality Issue or Out-of-Spec Feature"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
              <span className="hidden sm:inline">Report Quality Issue</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={onSwitchOperator}
              className="h-8 text-xs text-muted-foreground hover:text-foreground active:scale-[0.97]"
              title="Switch Operator (PIN / Lock)"
            >
              Switch User
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Currently Running Product & Active Run Card Details with Progress Bar */}
      <div className="p-3 rounded-xl bg-muted/20 border border-border/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Product & Cycle Time */}
        <div className="space-y-0.5 min-w-0">
          <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1.5">
            <Activity className="h-3 w-3 text-primary" /> Active Job / Product
          </div>
          <div className="font-bold text-xs sm:text-sm text-foreground truncate">
            {activeRunCard ? activeRunCard.productName : "No Active Run Card (Station Idle)"}
          </div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-2">
            <span>Part No: <strong className="text-foreground font-mono">{activeRunCard?.partNumber || "N/A"}</strong></span>
            <span>·</span>
            <span>Cycle Time: <strong className="text-foreground font-mono">{activeRunCard?.cycleTimeMinutes || 0}m</strong> / pc</span>
          </div>
        </div>

        {/* Active Run Card Quantities & Progress */}
        {activeRunCard && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0">
            <div className="grid grid-cols-4 gap-3 text-center sm:text-right font-mono">
              <div>
                <span className="text-[9px] uppercase font-bold text-muted-foreground block">Run Card</span>
                <span className="text-xs font-black text-foreground">{activeRunCard.runCardNo}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-muted-foreground block">Batch Qty</span>
                <span className="text-xs font-bold text-foreground">{totalQty}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-emerald-600 block">Confirmed</span>
                <span className="text-xs font-black text-emerald-600">{confirmedQty}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-amber-600 block">Balance</span>
                <span className="text-xs font-black text-amber-600">{balanceQty}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full sm:w-36 space-y-1">
              <div className="flex justify-between text-[10px] font-mono">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-bold text-foreground">{progressPercent}%</span>
              </div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-300 shadow-2xs"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
