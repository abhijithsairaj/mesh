"use client";

import { useState, useEffect } from "react";
import { Machine } from "@/types/mesh";
import { MachineRunCard, RunCardStatus, DowntimeEntry, QualityCorrectionEntry, CapaReviewData, ProductionIntervalEntry } from "@/types/machine-panel";
import { TerminalOperator } from "@/types/mesh-terminal";
import { MachinePanelStore } from "@/lib/machine-panel-store";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { MeshStore } from "@/lib/mesh-store";
import { MachineLiveStatusHeader } from "./machine-live-status-header";
import { RunCardBoardTab } from "./tabs/runcard-board-tab";
import { ProductionLogTab } from "./tabs/production-log-tab";
import { QualityCapaTab } from "./tabs/quality-capa-tab";
import { OeeReportTab } from "./tabs/oee-report-tab";
import { DowntimeQuickModal } from "./modals/downtime-quick-modal";
import { QualityIssueModal } from "./modals/quality-issue-modal";
import { AddRunCardModal } from "./modals/add-runcard-modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Layers,
  ClipboardList,
  ShieldAlert,
  Gauge,
  ArrowLeft,
  Boxes,
  UserCheck,
  X,
} from "lucide-react";

export type MachinePanelTab = "runcard_board" | "production_log" | "quality_capa" | "oee_report";

interface MachinePanelViewProps {
  initialMachineId?: string;
  machines: Machine[];
  onBackToFleet?: () => void;
}

export function MachinePanelView({
  initialMachineId,
  machines,
  onBackToFleet,
}: MachinePanelViewProps) {
  // Active Machine resolution
  const [selectedMachineId, setSelectedMachineId] = useState<string>(
    initialMachineId || machines[4]?.id || machines[0]?.id || "m-05"
  );
  const [activeTab, setActiveTab] = useState<MachinePanelTab>("runcard_board");

  // Local Reactive State from Stores
  const [runCards, setRunCards] = useState<MachineRunCard[]>([]);
  const [activeRunCard, setActiveRunCard] = useState<MachineRunCard | null>(null);
  const [shiftLog, setShiftLog] = useState(MachinePanelStore.getShiftLog(selectedMachineId));
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[0]);

  // Modals state
  const [isDowntimeOpen, setIsDowntimeOpen] = useState(false);
  const [isQualityIssueOpen, setIsQualityIssueOpen] = useState(false);
  const [isAddRunCardOpen, setIsAddRunCardOpen] = useState(false);
  const [isOperatorModalOpen, setIsOperatorModalOpen] = useState(false);

  // Sync current active machine object
  const currentMachine = machines.find((m) => m.id === selectedMachineId) || machines[0];

  const refreshState = () => {
    if (!currentMachine) return;
    const cards = MachinePanelStore.getRunCards(currentMachine.id);
    setRunCards(cards);
    setActiveRunCard(MachinePanelStore.getActiveRunCard(currentMachine.id));
    setShiftLog({ ...MachinePanelStore.getShiftLog(currentMachine.id) });
  };

  useEffect(() => {
    refreshState();
    const unsubMachine = MachinePanelStore.subscribe(refreshState);
    return unsubMachine;
  }, [selectedMachineId, currentMachine?.id]);

  useEffect(() => {
    try {
      const activeOp = OperatorStore.getActiveOperator();
      if (activeOp) setOperator(activeOp);
    } catch {}

    const unsubOp = OperatorStore.subscribe(() => {
      const activeOp = OperatorStore.getActiveOperator();
      if (activeOp) setOperator(activeOp);
    });
    return unsubOp;
  }, []);

  if (!currentMachine) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        <p>No machine selected or machine not found in fleet.</p>
        {onBackToFleet && (
          <Button variant="outline" size="sm" onClick={onBackToFleet} className="mt-4">
            Return to Fleet Overview
          </Button>
        )}
      </div>
    );
  }

  // Action Handlers
  const handleSelectMachine = (m: Machine) => {
    setSelectedMachineId(m.id);
  };

  const handleToggleMachineStatus = () => {
    const nextStatus = currentMachine.status === "running" ? "idle" : "running";
    MeshStore.updateMachineStatus(currentMachine.id, nextStatus);
  };

  const handleSetActiveRunCard = (runCardId: string) => {
    MachinePanelStore.setActiveRunCard(currentMachine.id, runCardId);
  };

  const handleUpdateRunCardStatus = (
    runCardId: string,
    status: RunCardStatus,
    reason?: string
  ) => {
    MachinePanelStore.updateRunCardStatus(runCardId, status, reason);
  };

  const handleAddRunCard = (card: Omit<MachineRunCard, "id" | "createdAt" | "updatedAt">) => {
    MachinePanelStore.addRunCard(card);
  };

  const handleAddIntervalRow = (
    entry: Omit<ProductionIntervalEntry, "id" | "acceptedQty" | "shortfall">
  ) => {
    MachinePanelStore.addProductionEntry(currentMachine.id, entry);
  };

  const handleDeleteIntervalRow = (entryId: string) => {
    MachinePanelStore.deleteProductionEntry(currentMachine.id, entryId);
  };

  const handleAddDowntime = (dt: Omit<DowntimeEntry, "id">) => {
    MachinePanelStore.addDowntime(currentMachine.id, dt);
  };

  const handleAddQualityCorrection = (
    qc: Omit<QualityCorrectionEntry, "id" | "lossTimeMinutes">
  ) => {
    MachinePanelStore.addQualityCorrection(currentMachine.id, qc);
  };

  const handleUpdateCapa = (capa: Partial<CapaReviewData>) => {
    MachinePanelStore.updateCapa(currentMachine.id, capa);
  };

  const handleSelectOperator = (op: TerminalOperator) => {
    OperatorStore.setActiveOperator(op);
    setOperator(op);
    setIsOperatorModalOpen(false);
  };

  const tabButtons: { id: MachinePanelTab; label: string; icon: any; count?: number }[] = [
    { id: "runcard_board", label: "Run Card Board", icon: Boxes, count: runCards.length },
    { id: "production_log", label: "Production Log", icon: ClipboardList, count: shiftLog.entries.length },
    { id: "quality_capa", label: "Quality & CAPA", icon: ShieldAlert, count: shiftLog.qualityCorrections.length },
    { id: "oee_report", label: "OEE Report (Auto-Calculated)", icon: Gauge },
  ];

  return (
    <div className="space-y-4">
      {/* Fleet Return Switcher Bar */}
      <div className="flex items-center justify-between gap-3 pb-1 border-b border-border/60">
        <div className="flex items-center gap-2">
          {onBackToFleet && (
            <Button
              variant="outline"
              size="sm"
              onClick={onBackToFleet}
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground active:scale-[0.97]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Fleet Overview</span>
            </Button>
          )}
          <Badge variant="outline" className="text-[11px] font-mono font-medium">
            Terminal Station: {currentMachine.code}
          </Badge>
        </div>
        <div className="text-[11px] text-muted-foreground hidden sm:block">
          Dynamic White-Label Production & Quality Sheet Engine
        </div>
      </div>

      {/* 1. Live Persistent Machine Status Header */}
      <MachineLiveStatusHeader
        machine={currentMachine}
        allMachines={machines}
        onSelectMachine={handleSelectMachine}
        activeRunCard={activeRunCard}
        operator={operator}
        onSwitchOperator={() => setIsOperatorModalOpen(true)}
        onOpenDowntime={() => setIsDowntimeOpen(true)}
        onOpenQualityIssue={() => setIsQualityIssueOpen(true)}
        onToggleStatus={handleToggleMachineStatus}
      />

      {/* 2. 4-Tab Navigation Strip */}
      <div className="flex items-center gap-1.5 p-1 bg-muted/40 rounded-xl border border-border/70 overflow-x-auto shadow-2xs">
        {tabButtons.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.97] ${
                isActive
                  ? "bg-background text-foreground shadow-xs border border-border/80"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/40"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? "bg-primary/10 text-primary font-bold" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Dynamic Tab Views */}
      <div className="pt-1">
        {activeTab === "runcard_board" && (
          <RunCardBoardTab
            machineId={currentMachine.id}
            runCards={runCards}
            onSetActiveRunCard={handleSetActiveRunCard}
            onUpdateStatus={handleUpdateRunCardStatus}
            onOpenAddModal={() => setIsAddRunCardOpen(true)}
          />
        )}

        {activeTab === "production_log" && (
          <ProductionLogTab
            shiftLog={shiftLog}
            activeRunCard={activeRunCard}
            onAddIntervalRow={handleAddIntervalRow}
            onDeleteIntervalRow={handleDeleteIntervalRow}
            onAddDowntime={handleAddDowntime}
            onOpenQuickDowntime={() => setIsDowntimeOpen(true)}
          />
        )}

        {activeTab === "quality_capa" && (
          <QualityCapaTab
            corrections={shiftLog.qualityCorrections}
            capa={shiftLog.capa}
            activeRunCard={activeRunCard}
            onAddCorrection={handleAddQualityCorrection}
            onUpdateCapa={handleUpdateCapa}
          />
        )}

        {activeTab === "oee_report" && (
          <OeeReportTab
            shiftLog={shiftLog}
            machineCode={currentMachine.code}
            machineName={currentMachine.name}
          />
        )}
      </div>

      {/* Modals */}
      <DowntimeQuickModal
        isOpen={isDowntimeOpen}
        onClose={() => setIsDowntimeOpen(false)}
        runCardNo={activeRunCard?.runCardNo || "RC-2026-001"}
        productName={activeRunCard?.productName || "Titanium Cranial PSI Plate"}
        onSave={handleAddDowntime}
      />

      <QualityIssueModal
        isOpen={isQualityIssueOpen}
        onClose={() => setIsQualityIssueOpen(false)}
        runCardNo={activeRunCard?.runCardNo || "RC-2026-001"}
        productName={activeRunCard?.productName || "Titanium Cranial PSI Plate"}
        onSave={handleAddQualityCorrection}
      />

      <AddRunCardModal
        isOpen={isAddRunCardOpen}
        onClose={() => setIsAddRunCardOpen(false)}
        machineId={currentMachine.id}
        onSave={handleAddRunCard}
      />

      {/* Operator Switcher Dialog */}
      {isOperatorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-card border border-border p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-border/70">
              <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
                <UserCheck className="h-4 w-4 text-primary" />
                <span>Switch Terminal Operator</span>
              </div>
              <button
                onClick={() => setIsOperatorModalOpen(false)}
                className="h-7 w-7 rounded-lg border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {defaultBaseOperators.map((op) => {
                const isCurrent = op.id === operator.id;
                return (
                  <button
                    key={op.id}
                    onClick={() => handleSelectOperator(op)}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                      isCurrent
                        ? "border-primary bg-primary/5"
                        : "border-border/70 hover:bg-muted/50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-foreground">{op.name}</span>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono">
                          {op.role}
                        </Badge>
                      </div>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        Badge ID: {op.badgeId}
                      </span>
                    </div>
                    {isCurrent && (
                      <Badge variant="default" className="text-[10px]">
                        Active
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2 border-t border-border/70">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsOperatorModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
