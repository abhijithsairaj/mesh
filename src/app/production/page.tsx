"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Machine, MachineCategory } from "@/types/mesh";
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
} from "lucide-react";

export default function MachineFleetPage() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "manual" | "cnc_edm">("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setMachines(MeshStore.getMachines());
    const unsub = MeshStore.subscribe(() => {
      setMachines(MeshStore.getMachines());
    });
    return unsub;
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Machine Fleet Production Kiosk
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live telemetry and job dispatch across Manual (Lathe, Geedee, DRO, Grinding) & CNC (Swiss, Turning, VMC, Wire EDM, Sparking, Laser).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="success" className="px-3 py-1 text-xs">
              {runningCount} Running
            </Badge>
            <Badge variant="outline" className="px-3 py-1 text-xs">
              {idleCount} Idle / Setup
            </Badge>
            {maintenanceCount > 0 && (
              <Badge variant="destructive" className="px-3 py-1 text-xs animate-pulse">
                {maintenanceCount} Halted / Fault
              </Badge>
            )}
          </div>
        </div>

        {/* Filter Navigation */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-card p-3 rounded-xl border border-border">
          <div className="flex items-center gap-2">
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search machine, code, or operator..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 text-xs h-8"
              />
            </div>
            <div className="flex items-center gap-1 bg-muted p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  activeTab === "all" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
                }`}
              >
                All Fleet (10)
              </button>
              <button
                onClick={() => setActiveTab("manual")}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  activeTab === "manual" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
                }`}
              >
                Manual Machines (4)
              </button>
              <button
                onClick={() => setActiveTab("cnc_edm")}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  activeTab === "cnc_edm" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
                }`}
              >
                CNC & EDM Lines (6)
              </button>
            </div>
          </div>
          <span className="text-xs text-muted-foreground">
            Refractometer Brix & Dielectric Resistivity Monitored Daily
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

                  {/* Machine Telemetry & Quality Metrics */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    {machine.lastCoolantRefractometerBrix !== undefined && (
                      <div className="p-2 bg-background border border-border rounded flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5 text-blue-500" />
                        <div>
                          <div className="text-[10px] text-muted-foreground">Coolant Brix</div>
                          <div className="font-bold text-foreground">
                            {machine.lastCoolantRefractometerBrix}%
                          </div>
                        </div>
                      </div>
                    )}

                    {machine.lastDielectricResistivityMOhm !== undefined && (
                      <div className="p-2 bg-background border border-border rounded flex items-center gap-1.5">
                        <Gauge className="h-3.5 w-3.5 text-indigo-500" />
                        <div>
                          <div className="text-[10px] text-muted-foreground">EDM Resistivity</div>
                          <div className="font-bold text-foreground">
                            {machine.lastDielectricResistivityMOhm} MΩ·cm
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="p-2 bg-background border border-border rounded flex items-center gap-1.5 col-span-2">
                      <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                      <div>
                        <div className="text-[10px] text-muted-foreground">Calibration Due</div>
                        <div className="font-medium text-foreground">
                          {machine.nextCalibrationDue} (Valid)
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Control Action Buttons */}
                  <div className="flex items-center gap-2 pt-1 border-t border-border">
                    {machine.status === "maintenance" ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleClearMaintenance(machine.id)}
                        className="flex-1 gap-1.5 text-xs h-7 font-bold shadow-xs"
                      >
                        <AlertTriangle className="h-3 w-3" /> Clear Fault & Resume
                      </Button>
                    ) : (
                      <Button
                        variant={machine.status === "running" ? "outline" : "default"}
                        size="sm"
                        onClick={() => toggleMachineState(machine.id)}
                        className="flex-1 gap-1.5 text-xs h-7"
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
                    <Button variant="secondary" size="sm" className="gap-1 text-xs h-7">
                      <RotateCcw className="h-3 w-3" /> Setup Sheet
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </MeshShell>
  );
}
