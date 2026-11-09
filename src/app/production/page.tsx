"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Machine, MachineCategory } from "@/types/mesh";
import { CoolantBrixModal } from "@/components/production/coolant-brix-modal";
import { MachineSetupSheetModal } from "@/components/production/machine-setup-sheet-modal";
import {
  Cpu,
  Play,
  Pause,
  RotateCcw,
  Gauge,
  Droplets,
  Calendar,
  User,
  Activity,
  Layers,
  Wrench,
  Search,
  AlertTriangle,
  Timer,
  Zap,
} from "lucide-react";

export default function MachineFleetPage() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "manual" | "cnc_edm">("all");
  const [search, setSearch] = useState("");
  const [selectedBrixMachine, setSelectedBrixMachine] = useState<Machine | null>(null);
  const [selectedSetupSheetMachine, setSelectedSetupSheetMachine] = useState<Machine | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(228);
  const [spindleLoads, setSpindleLoads] = useState<Record<string, number>>({
    "m-05": 74,
    "m-06": 68,
    "m-07": 88,
    "m-08": 52,
    "m-09": 62,
    "m-10": 45,
  });

  useEffect(() => {
    setMachines(MeshStore.getMachines());
    const unsub = MeshStore.subscribe(() => {
      setMachines(MeshStore.getMachines());
    });
    return unsub;
  }, []);

  useEffect(() => {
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
    return () => clearInterval(timer);
  }, []);

  const runningCount = machines.filter((m) => m.status === "running").length;
  const idleCount = machines.filter((m) => m.status === "idle" || m.status === "setup").length;
  const maintenanceCount = machines.filter((m) => m.status === "maintenance").length;

  const filteredMachines = machines.filter((m) => {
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

  const toggleMachineState = (id: string) => {
    const m = machines.find((item) => item.id === id);
    if (!m) return;
    const nextStatus = m.status === "running" ? "idle" : "running";
    MeshStore.updateMachineStatus(id, nextStatus);
  };

  const handleClearMaintenance = (id: string) => {
    MeshStore.updateMachineStatus(id, "idle");
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-border/70">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" />
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Machine Fleet Production Kiosk
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live telemetry and job dispatch across Manual (Lathe, Geedee, DRO, Grinding) & CNC (Swiss, Turning, VMC, Wire EDM, Sparking, Laser).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="success" className="px-2.5 py-0.5 text-xs font-semibold">
              {runningCount} Running
            </Badge>
            <Badge variant="outline" className="px-2.5 py-0.5 text-xs font-semibold">
              {idleCount} Idle / Setup
            </Badge>
            {maintenanceCount > 0 && (
              <Badge variant="destructive" className="px-2.5 py-0.5 text-xs font-semibold animate-pulse">
                {maintenanceCount} Halted / Fault
              </Badge>
            )}
          </div>
        </div>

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
            const isManual = ["manual_lathe", "geedee_lathe", "dro_milling", "grinding"].includes(
              machine.category
            );

            return (
              <Card
                key={machine.id}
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

                      {/* Spindle Load % Gauge for CNC */}
                      {!isManual && (
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-muted-foreground flex items-center gap-1">
                              <Zap className="h-2.5 w-2.5 text-amber-500" /> Spindle Load:
                            </span>
                            <span className={`font-mono font-bold tabular-nums ${
                              (spindleLoads[machine.id] || 65) > 85 ? "text-destructive font-black" : "text-foreground"
                            }`}>
                              {spindleLoads[machine.id] || 65}%
                              {(spindleLoads[machine.id] || 65) > 85 && " (High Load)"}
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 rounded-full ${
                                (spindleLoads[machine.id] || 65) > 85
                                  ? "bg-destructive"
                                  : (spindleLoads[machine.id] || 65) > 75
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                              }`}
                              style={{ width: `${spindleLoads[machine.id] || 65}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Machine Telemetry & Quality Metrics with Concentric Radius */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    {machine.lastCoolantRefractometerBrix !== undefined && (
                      <button
                        type="button"
                        onClick={() => setSelectedBrixMachine(machine)}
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

                  {/* Control Action Buttons: Inverted CTA Fixed */}
                  <div className="flex items-center gap-2 pt-1 border-t border-border/70">
                    {machine.status === "maintenance" ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleClearMaintenance(machine.id)}
                        className="flex-1 gap-1.5 text-xs h-7.5 font-semibold shadow-xs active:scale-[0.97]"
                      >
                        <AlertTriangle className="h-3 w-3" /> Clear Fault & Resume
                      </Button>
                    ) : (
                      <Button
                        variant={machine.status === "running" ? "outline" : "default"}
                        size="sm"
                        onClick={() => toggleMachineState(machine.id)}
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
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedSetupSheetMachine(machine)}
                      className="gap-1 text-xs h-7.5 text-muted-foreground hover:text-foreground active:scale-[0.97]"
                    >
                      <RotateCcw className="h-3 w-3" /> Setup Sheet
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Coolant Brix Logger Modal */}
      {selectedBrixMachine && (
        <CoolantBrixModal
          machineId={selectedBrixMachine.id}
          machineCode={selectedBrixMachine.code}
          machineName={selectedBrixMachine.name}
          currentBrix={selectedBrixMachine.lastCoolantRefractometerBrix}
          isOpen={!!selectedBrixMachine}
          onClose={() => setSelectedBrixMachine(null)}
        />
      )}

      {/* Machine G-Code Setup Sheet Modal */}
      {selectedSetupSheetMachine && (
        <MachineSetupSheetModal
          machine={selectedSetupSheetMachine}
          isOpen={!!selectedSetupSheetMachine}
          onClose={() => setSelectedSetupSheetMachine(null)}
        />
      )}
    </MeshShell>
  );
}
