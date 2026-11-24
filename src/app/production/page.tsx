"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Machine } from "@/types/mesh";
import { CoolantBrixModal } from "@/components/production/coolant-brix-modal";
import { MachineSetupSheetModal } from "@/components/production/machine-setup-sheet-modal";
import { MachineFleetGrid } from "@/components/production/machine-fleet-grid";
import { MachinePanelView } from "@/components/machine-panel/machine-panel-view";
import {
  Cpu,
  LayoutGrid,
  SlidersHorizontal,
} from "lucide-react";

export default function MachineFleetPage() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [viewMode, setViewMode] = useState<"fleet" | "panel">("fleet");
  const [selectedMachineId, setSelectedMachineId] = useState<string>("m-05");
  const [selectedBrixMachine, setSelectedBrixMachine] = useState<Machine | null>(null);
  const [selectedSetupSheetMachine, setSelectedSetupSheetMachine] = useState<Machine | null>(null);

  useEffect(() => {
    setMachines(MeshStore.getMachines());
    const unsub = MeshStore.subscribe(() => {
      setMachines(MeshStore.getMachines());
    });
    return unsub;
  }, []);

  // Parse deep-link query params on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const params = new URLSearchParams(window.location.search);
        const m = params.get("machine");
        const v = params.get("view");
        if (m) {
          setSelectedMachineId(m);
          setViewMode("panel");
        } else if (v === "panel") {
          setViewMode("panel");
        }
      } catch {}
    }
  }, []);

  const runningCount = machines.filter((m) => m.status === "running").length;
  const idleCount = machines.filter((m) => m.status === "idle" || m.status === "setup").length;
  const maintenanceCount = machines.filter((m) => m.status === "maintenance").length;

  const toggleMachineState = (id: string) => {
    const m = machines.find((item) => item.id === id);
    if (!m) return;
    const nextStatus = m.status === "running" ? "idle" : "running";
    MeshStore.updateMachineStatus(id, nextStatus);
  };

  const handleClearMaintenance = (id: string) => {
    MeshStore.updateMachineStatus(id, "idle");
  };

  const handleOpenPanel = (machineId: string) => {
    setSelectedMachineId(machineId);
    setViewMode("panel");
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
                {viewMode === "fleet" ? "Machine Fleet Production Kiosk" : "Station Terminal & Production Log"}
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {viewMode === "fleet"
                ? "Live telemetry and job dispatch across Manual (Lathe, Geedee, DRO, Grinding) & CNC (Swiss, Turning, VMC, Wire EDM, Sparking, Laser)."
                : "Active Run Card scheduling, single-input production and downtime log with dynamic OEE derivation."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Switcher Toggle */}
            <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl border border-border/60 shadow-2xs">
              <button
                onClick={() => setViewMode("fleet")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] ${
                  viewMode === "fleet"
                    ? "bg-background text-foreground shadow-xs border border-border/80"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Fleet Overview (10)</span>
              </button>
              <button
                onClick={() => setViewMode("panel")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] ${
                  viewMode === "panel"
                    ? "bg-background text-foreground shadow-xs border border-border/80"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Machine Panel & OEE</span>
              </button>
            </div>

            {/* Live Count Badges */}
            <Badge variant="success" className="px-2.5 py-1 text-xs font-semibold">
              {runningCount} Running
            </Badge>
            <Badge variant="outline" className="px-2.5 py-1 text-xs font-semibold">
              {idleCount} Idle / Setup
            </Badge>
            {maintenanceCount > 0 && (
              <Badge variant="destructive" className="px-2.5 py-1 text-xs font-semibold animate-pulse">
                {maintenanceCount} Fault
              </Badge>
            )}
          </div>
        </div>

        {/* Dynamic View Mode */}
        {viewMode === "fleet" ? (
          <MachineFleetGrid
            machines={machines}
            onOpenPanel={handleOpenPanel}
            onOpenBrix={(m) => setSelectedBrixMachine(m)}
            onOpenSetupSheet={(m) => setSelectedSetupSheetMachine(m)}
            onToggleState={toggleMachineState}
            onClearMaintenance={handleClearMaintenance}
          />
        ) : (
          <MachinePanelView
            initialMachineId={selectedMachineId}
            machines={machines}
            onBackToFleet={() => setViewMode("fleet")}
          />
        )}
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
