"use client";

import { useState, useEffect } from "react";
import { Machine } from "@/types/mesh";
import { MachineRunCard, RunCardStatus, DowntimeEntry, QualityCorrectionEntry, CapaReviewData, ProductionIntervalEntry } from "@/types/machine-panel";
import { TerminalOperator } from "@/types/mesh-terminal";
import { MachinePanelStore } from "@/lib/machine-panel-store";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { MeshStore } from "@/lib/mesh-store";
import { SafetyStore } from "@/lib/safety-store";
import { CompetencyStore } from "@/lib/competency-store";
import { InventoryStore } from "@/lib/inventory-store";
import { evaluateMachineInterlocks, PokaYokeResult } from "@/lib/poka-yoke";
import { invokeVelocityMonitor } from "@/lib/edge-ai-client";
import { LOTORecord } from "@/types/mesh-terminal";
import Link from "next/link";
import { MachineLiveStatusHeader } from "./machine-live-status-header";
import { RunCardBoardTab } from "./tabs/runcard-board-tab";
import { ProductionLogTab } from "./tabs/production-log-tab";
import { QualityCapaTab } from "./tabs/quality-capa-tab";
import { OeeReportTab } from "./tabs/oee-report-tab";
import { DowntimeQuickModal } from "./modals/downtime-quick-modal";
import { QualityIssueModal } from "./modals/quality-issue-modal";
import { AddRunCardModal } from "./modals/add-runcard-modal";
import { ProfileSwitcherModal } from "@/components/layout/profile-switcher-modal";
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
  Lock,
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
  const [lotoRecords, setLotoRecords] = useState<LOTORecord[]>([]);
  const [interlockAlert, setInterlockAlert] = useState<string | null>(null);
  const [velocityBanner, setVelocityBanner] = useState<string | null>(null);
  const [, setInterlockTick] = useState(0);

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

    setLotoRecords(SafetyStore.getLotoRecords());

    const unsubOp = OperatorStore.subscribe(() => {
      const activeOp = OperatorStore.getActiveOperator();
      if (activeOp) setOperator(activeOp);
    });

    const unsubSafety = SafetyStore.subscribe(() => {
      setLotoRecords(SafetyStore.getLotoRecords());
      setInterlockTick((t) => t + 1);
    });
    const unsubComp = CompetencyStore.subscribe(() => setInterlockTick((t) => t + 1));
    const unsubInv = InventoryStore.subscribe(() => setInterlockTick((t) => t + 1));
    const unsubMesh = MeshStore.subscribe(() => setInterlockTick((t) => t + 1));

    return () => {
      unsubOp();
      unsubSafety();
      unsubComp();
      unsubInv();
      unsubMesh();
    };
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

  const interlockResult: PokaYokeResult = evaluateMachineInterlocks(
    currentMachine,
    operator,
    activeRunCard
  );

  const handleToggleMachineStatus = () => {
    const nextStatus = currentMachine.status === "running" ? "idle" : "running";
    if (nextStatus === "running" && !interlockResult.canRun) {
      setInterlockAlert(
        `Poka-Yoke Interlock Blocked: ${interlockResult.checks[0]?.title} — resolve before starting cycle.`
      );
      setTimeout(() => setInterlockAlert(null), 5000);
      return;
    }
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
    if (status === "running" && !interlockResult.canRun) {
      setInterlockAlert(
        `Poka-Yoke Interlock Blocked: ${interlockResult.checks[0]?.title} — resolve before running.`
      );
      setTimeout(() => setInterlockAlert(null), 5000);
      return;
    }
    MachinePanelStore.updateRunCardStatus(runCardId, status, reason);
  };

  const handleAddRunCard = (card: Omit<MachineRunCard, "id" | "createdAt" | "updatedAt">) => {
    MachinePanelStore.addRunCard(card);
  };

  const handleAddIntervalRow = (
    entry: Omit<ProductionIntervalEntry, "id" | "acceptedQty" | "shortfall">
  ) => {
    MachinePanelStore.addProductionEntry(currentMachine.id, entry);
    if (entry.achievedQty > 0 && entry.cycleTime > 0) {
      const baseline = activeRunCard?.cycleTimeMinutes || 12;
      invokeVelocityMonitor({
        taskId: activeRunCard?.id || "rc-active",
        stepId: `step-${Date.now()}`,
        machineId: currentMachine.code,
        actualCycleMinutes: entry.cycleTime,
        baselineCycleMinutes: baseline,
      }).then((res) => {
        if (res.alert_triggered) {
          setVelocityBanner(res.message);
          setTimeout(() => setVelocityBanner(null), 8000);
        }
      });
    }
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

  const activeLoto = lotoRecords.find(
    (l) =>
      l.status === "active_locked" &&
      (l.machineId === currentMachine.id || l.machineCode.toLowerCase() === currentMachine.code.toLowerCase())
  );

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

      {/* Active LOTO Interlock Warning Banner */}
      {activeLoto && (
        <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-rose-500/20 text-rose-600 flex items-center justify-center shrink-0">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <div className="font-bold uppercase tracking-wider flex items-center gap-2">
                <span>OSHA LOTO Physical Isolation Interlock</span>
                <Badge variant="outline" className="text-[9px] bg-rose-500/20 text-rose-600 border-rose-500/40 font-mono">
                  TAG: {activeLoto.lockoutNumber}
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Locked by <span className="font-semibold text-foreground">{activeLoto.installedBy}</span>: &ldquo;{activeLoto.reason}&rdquo;. Station energy physically isolated.
              </p>
            </div>
          </div>
          <Link href="/safety/loto" className="shrink-0">
            <Button size="sm" variant="outline" className="h-7 text-xs border-rose-500/40 text-rose-600 hover:bg-rose-500/20 active:scale-[0.97]">
              Authorize Release in LOTO Hub
            </Button>
          </Link>
        </div>
      )}

      {/* Cross-Module Poka-Yoke Interlocks (Competency, Calibration, Quality Hold) */}
      {!interlockResult.canRun &&
        interlockResult.checks
          .filter((c) => c.category !== "loto")
          .map((check) => (
            <div
              key={check.id}
              className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-bold uppercase tracking-wider flex items-center gap-2">
                    <span>Poka-Yoke Gate: {check.title}</span>
                    <Badge variant="outline" className="text-[9px] border-amber-500/40 font-mono">
                      BLOCKING
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{check.detail}</p>
                </div>
              </div>
              <Link href={check.actionHref} className="shrink-0">
                <Button size="sm" variant="outline" className="h-7 text-xs border-amber-500/40 hover:bg-amber-500/20 active:scale-[0.97]">
                  {check.actionLabel}
                </Button>
              </Link>
            </div>
          ))}

      {interlockAlert && (
        <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-600 text-xs font-semibold">
          {interlockAlert}
        </div>
      )}

      {velocityBanner && (
        <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 text-xs font-medium">
          ⚡ {velocityBanner}
        </div>
      )}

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
        machineId={currentMachine.id}
        operatorName={activeRunCard?.operatorName || "Machine Operator"}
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

      {/* Unified PIN-Protected Profile Switcher */}
      <ProfileSwitcherModal
        isOpen={isOperatorModalOpen}
        onClose={() => setIsOperatorModalOpen(false)}
        currentOperator={operator}
        onAuthenticated={(verified) => setOperator(verified)}
      />
    </div>
  );
}
