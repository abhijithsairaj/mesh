"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Machine } from "@/types/mesh";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { SafetyStore } from "@/lib/safety-store";
import { LOTORecord, TerminalOperator } from "@/types/mesh-terminal";
import { MachineCardItem } from "./machine-card-item";
import {
  Search,
  Users,
  User,
  ChevronRight,
} from "lucide-react";

interface MachineFleetGridProps {
  machines: Machine[];
  onOpenPanel: (machineId: string) => void;
  onOpenBrix: (machine: Machine) => void;
  onOpenSetupSheet: (machine: Machine) => void;
  onToggleState: (id: string) => void;
  onClearMaintenance: (id: string) => void;
}

export function MachineFleetGrid({
  machines,
  onOpenPanel,
  onOpenBrix,
  onOpenSetupSheet,
  onToggleState,
  onClearMaintenance,
}: MachineFleetGridProps) {
  const [activeTab, setActiveTab] = useState<"all" | "manual" | "cnc_edm">("all");
  const [search, setSearch] = useState("");
  const [secondsRemaining, setSecondsRemaining] = useState<number>(228);
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[3]);
  const [allOperators, setAllOperators] = useState<TerminalOperator[]>(defaultBaseOperators);
  const [lotoRecords, setLotoRecords] = useState<LOTORecord[]>([]);
  const [showAllForSupervisor, setShowAllForSupervisor] = useState(false);
  const [spindleLoads, setSpindleLoads] = useState<Record<string, number>>({
    "m-05": 74,
    "m-06": 68,
    "m-07": 88,
    "m-08": 52,
    "m-09": 62,
    "m-10": 45,
  });

  useEffect(() => {
    setOperator(OperatorStore.getActiveOperator());
    setAllOperators(OperatorStore.getOperators());
    setLotoRecords(SafetyStore.getLotoRecords());

    const unsubOp = OperatorStore.subscribe(() => {
      setOperator(OperatorStore.getActiveOperator());
      setAllOperators(OperatorStore.getOperators());
    });

    const unsubSafety = SafetyStore.subscribe(() => {
      setLotoRecords(SafetyStore.getLotoRecords());
    });

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 1 ? prev - 1 : 240));
      setSpindleLoads((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          const delta = (Math.random() - 0.5) * 3;
          next[key] = Math.max(30, Math.min(95, Math.round(next[key] + delta)));
        });
        return next;
      });
    }, 2000);

    return () => {
      clearInterval(timer);
      unsubOp();
      unsubSafety();
    };
  }, []);

  const isRestrictedOperator = operator.role === "operator" && !showAllForSupervisor;
  const boundMachineList = operator.boundMachines || [];

  const filteredMachines = machines.filter((m) => {
    // Restrict standard operator to assigned bound machines
    if (isRestrictedOperator && boundMachineList.length > 0) {
      const isBound =
        boundMachineList.includes(m.id) ||
        boundMachineList.some((b) => b.toLowerCase() === m.code.toLowerCase());
      if (!isBound) return false;
    }

    const isManual = ["manual_lathe", "geedee_lathe", "dro_milling", "grinding"].includes(m.category);
    const isCncEdm = [
      "sliding_headstock_cnc",
      "cnc_turning",
      "vmc",
      "wire_cutting_edm",
      "sparking_edm",
      "laser_marking",
    ].includes(m.category);

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "manual" && isManual) ||
      (activeTab === "cnc_edm" && isCncEdm);

    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.code.toLowerCase().includes(search.toLowerCase()) ||
      (m.currentOperator && m.currentOperator.toLowerCase().includes(search.toLowerCase()));

    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Operator Bound Scope Notification */}
      {isRestrictedOperator && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-primary/20 text-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-primary shrink-0" />
            <div>
              <span className="font-semibold text-foreground">Station Binding Enforced: </span>
              <span className="text-muted-foreground">
                Showing only machines assigned to your operator badge ({boundMachineList.join(", ") || "None assigned"}).
              </span>
            </div>
          </div>
          <Badge variant="outline" className="text-[10px] bg-primary/20 text-primary border-primary/40 font-mono shrink-0">
            {operator.name} ({operator.badgeId})
          </Badge>
        </div>
      )}

      {/* Supervisor Allocation Overview */}
      {(operator.role === "supervisor" || operator.role === "admin") && (
        <div className="p-3 rounded-xl bg-card border border-border/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <Users className="h-4 w-4 text-primary" />
              <span>Shift Floor Allocation Matrix (Supervisor Scope)</span>
            </div>
            <Link href="/supervisor">
              <Button size="sm" variant="outline" className="h-6.5 text-[10px] gap-1 hover:bg-muted active:scale-[0.97]">
                Open Shift Roster Board <ChevronRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-[11px]">
            {allOperators.map((op) => (
              <div key={op.id} className="p-2 rounded-lg bg-muted/40 border border-border/60 space-y-0.5">
                <div className="font-semibold text-foreground truncate flex items-center justify-between">
                  <span className="truncate">{op.name}</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${op.role === "operator" ? "bg-emerald-500" : "bg-primary"}`} />
                </div>
                <div className="text-[10px] text-muted-foreground truncate">
                  {op.boundMachines && op.boundMachines.length > 0 ? (
                    <span className="font-mono text-primary font-bold">{op.boundMachines.join(", ")}</span>
                  ) : (
                    <span className="italic">Floater / Unassigned</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-card p-2.5 rounded-xl border border-border/70 shadow-2xs">
        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search machine, code, or operator..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 text-xs h-8 bg-background border-border/80"
            />
          </div>
          <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg text-xs border border-border/40">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-2.5 py-1 rounded-md font-medium text-xs transition-colors active:scale-[0.97] ${
                activeTab === "all" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All Fleet (10)
            </button>
            <button
              onClick={() => setActiveTab("manual")}
              className={`px-2.5 py-1 rounded-md font-medium text-xs transition-colors active:scale-[0.97] ${
                activeTab === "manual" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Manual (4)
            </button>
            <button
              onClick={() => setActiveTab("cnc_edm")}
              className={`px-2.5 py-1 rounded-md font-medium text-xs transition-colors active:scale-[0.97] ${
                activeTab === "cnc_edm" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              CNC & EDM (6)
            </button>
          </div>
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          Optical Brix & Dielectric Resistivity Monitored Daily
        </span>
      </div>

      {/* Machine Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMachines.map((machine) => {
          const activeLoto = lotoRecords.find(
            (l) =>
              l.status === "active_locked" &&
              (l.machineId === machine.id || l.machineCode.toLowerCase() === machine.code.toLowerCase())
          );

          return (
            <MachineCardItem
              key={machine.id}
              machine={machine}
              activeLoto={activeLoto}
              spindleLoad={spindleLoads[machine.id]}
              secondsRemaining={secondsRemaining}
              onOpenPanel={onOpenPanel}
              onOpenBrix={onOpenBrix}
              onOpenSetupSheet={onOpenSetupSheet}
              onClearMaintenance={onClearMaintenance}
              onToggleState={onToggleState}
            />
          );
        })}
      </div>
    </div>
  );
}
