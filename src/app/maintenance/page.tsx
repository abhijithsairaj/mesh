"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialMaintenanceTasks, initialSpareParts } from "@/lib/mock-data";
import { MaintenanceTask, SparePart } from "@/types/mesh";
import { SchedulePMModal } from "@/components/maintenance/schedule-pm-modal";
import { LogBreakdownModal } from "@/components/maintenance/log-breakdown-modal";
import { TechnicianSignoffModal } from "@/components/maintenance/technician-signoff-modal";
import {
  MaintenancePMTable,
  MaintenanceBreakdownsTable,
  MaintenanceSparesTable,
  BreakdownLog,
} from "@/components/maintenance/maintenance-tables";
import { MaintenanceStore, initialBreakdowns } from "@/lib/maintenance-store";
import { MeshStore } from "@/lib/mesh-store";
import { invokeDiagnosticAgent, DiagnosticAgentResult } from "@/lib/edge-ai-client";
import {
  Wrench,
  Clock,
  ShieldCheck,
  Package,
  Plus,
  AlertOctagon,
  Sparkles,
  Flame,
} from "lucide-react";

export default function MaintenancePage() {
  const [tasks, setTasks] = useState<MaintenanceTask[]>(initialMaintenanceTasks);
  const [breakdowns, setBreakdowns] = useState<BreakdownLog[]>(initialBreakdowns);
  const [spares] = useState<SparePart[]>(initialSpareParts);
  const [activeTab, setActiveTab] = useState<"pm" | "breakdowns" | "spares">("pm");
  const [pmFilter, setPmFilter] = useState<string>("all");

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isBreakdownModalOpen, setIsBreakdownModalOpen] = useState(false);
  const [signingTask, setSigningTask] = useState<MaintenanceTask | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [aiDiagnosis, setAiDiagnosis] = useState<{ ticketId: string; machineCode: string; result: DiagnosticAgentResult } | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  useEffect(() => {
    setTasks(MaintenanceStore.getTasks());
    setBreakdowns(MaintenanceStore.getBreakdowns());
    return MaintenanceStore.subscribe(() => {
      setTasks(MaintenanceStore.getTasks());
      setBreakdowns(MaintenanceStore.getBreakdowns());
    });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSchedulePM = (data: {
    machineCode: string;
    taskName: string;
    frequencyDays: number;
    technician: string;
    notes: string;
  }) => {
    const newTask: MaintenanceTask = {
      id: `task-${Date.now()}`,
      machineId: `m-${data.machineCode.toLowerCase()}`,
      machineCode: data.machineCode,
      taskName: data.taskName,
      category: "lubrication",
      frequencyDays: data.frequencyDays,
      lastServicedDate: new Date().toISOString().substring(0, 10),
      nextDueDate: new Date(Date.now() + data.frequencyDays * 86400000).toISOString().substring(0, 10),
      status: "upcoming",
      technician: data.technician,
      notes: data.notes,
    };
    MaintenanceStore.addPMTask(newTask);
    showToast(`PM routine "${data.taskName}" scheduled for ${data.machineCode}`);
  };

  const handleLogBreakdown = (data: {
    machineCode: string;
    incidentType: string;
    severity: "critical" | "major" | "minor";
    reportedBy: string;
    symptomDescription: string;
    isLineHalted: boolean;
  }) => {
    const newLog: BreakdownLog = {
      id: `cm-${Date.now()}`,
      ...data,
      loggedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "open",
    };
    MaintenanceStore.addBreakdown(newLog);
    if (data.isLineHalted) {
      MeshStore.setMachineStatus(data.machineCode, "maintenance");
    }
    showToast(`Breakdown ticket dispatched for ${data.machineCode}`);
    setActiveTab("breakdowns");
  };

  const handleCompleteSignOff = (
    taskId: string,
    pin: string,
    reading: string,
    notes: string
  ) => {
    MaintenanceStore.completeSignOff(taskId, pin, reading, notes);
    showToast("Maintenance routine signed off with electronic verification");
  };

  const handleResolveBreakdown = (id: string) => {
    const target = breakdowns.find((b) => b.id === id);
    MaintenanceStore.resolveBreakdown(id);
    if (target?.machineCode) {
      MeshStore.setMachineStatus(target.machineCode, "idle");
    }
    showToast("Breakdown ticket marked resolved");
  };

  const handleRunAiDiagnosis = async (log: BreakdownLog) => {
    setIsDiagnosing(true);
    try {
      const result = await invokeDiagnosticAgent({
        ticketId: log.id,
        machineId: log.machineCode,
        description: log.symptomDescription,
      });
      setAiDiagnosis({ ticketId: log.id, machineCode: log.machineCode, result });
      showToast(`Diagnostic AI completed analysis for ${log.machineCode} (${result.source}).`);
    } finally {
      setIsDiagnosing(false);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (pmFilter === "all") return true;
    return t.status === pmFilter;
  });

  return (
    <MeshShell>
      <div className="space-y-6 max-w-[1600px] mx-auto pb-8 text-xs">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wrench className="h-5 w-5 text-primary" />
              <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                Machine Preventative Maintenance (PM) & Spares Depot
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Scheduled calibration cycles, corrective maintenance (CM) tickets, Wire EDM resin/filters, and Swiss guide bushings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsBreakdownModalOpen(true)}
              className="text-xs h-8 gap-1.5 text-rose-600 border-rose-500/40 hover:bg-rose-500/10 active:scale-[0.97]"
            >
              <AlertOctagon className="h-3.5 w-3.5" /> Log Breakdown (CM)
            </Button>
            <Button
              size="sm"
              onClick={() => setIsScheduleModalOpen(true)}
              className="text-xs h-8 gap-1.5 font-semibold active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Schedule PM Routine
            </Button>
          </div>
        </div>

        {/* Sync Toast Feedback */}
        {toastMessage && (
          <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-xs font-medium text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/75 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Active PM Routines</span>
                <Clock className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
                {tasks.length} Active
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-[11px] text-muted-foreground">Fleet-wide maintenance cycles</p>
            </CardContent>
          </Card>

          <Card className="bg-card/75 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Open Breakdowns</span>
                <Flame className="h-4 w-4 text-rose-500" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-rose-600 dark:text-rose-400 pt-0.5 tracking-tight">
                {breakdowns.filter((b) => b.status !== "resolved").length} Critical CM
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-[11px] text-rose-600 font-medium">1 Line Stoppage Active</p>
            </CardContent>
          </Card>

          <Card className="bg-card/75 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Spares In Depot</span>
                <Package className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-emerald-600 pt-0.5 tracking-tight">
                {spares.reduce((sum, s) => sum + s.stockQty, 0)} Units
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-[11px] text-muted-foreground">Filters, resin drums, bushings</p>
            </CardContent>
          </Card>

          <Card className="bg-card/75 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Fleet Availability</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
                98.2%
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-[11px] text-emerald-600 font-medium">MTBF: 1,420h | MTTR: 48m</p>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-card border border-border/70 shadow-2xs">
          <button
            onClick={() => setActiveTab("pm")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "pm"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Scheduled PM Routines ({tasks.length})
          </button>
          <button
            onClick={() => setActiveTab("breakdowns")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === "breakdowns"
                ? "bg-rose-600 text-white font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>Breakdowns & CM Tickets</span>
            <Badge variant="outline" className="text-[9px] h-4 px-1 bg-white/20 text-white border-none">
              {breakdowns.filter((b) => b.status !== "resolved").length}
            </Badge>
          </button>
          <button
            onClick={() => setActiveTab("spares")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "spares"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Spares & Consumables Depot ({spares.length})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === "pm" && (
          <MaintenancePMTable
            tasks={filteredTasks}
            pmFilter={pmFilter}
            onSetFilter={setPmFilter}
            onOpenSignOff={(task) => setSigningTask(task)}
          />
        )}

        {activeTab === "breakdowns" && (
          <div className="space-y-4">
            {breakdowns.some((b) => b.status !== "resolved") && (
              <Card className="bg-primary/5 border-primary/25">
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-foreground flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      <span>AI Diagnostic Agent (Edge Function + pgvector)</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Analyze open breakdown symptoms against historical CNC failure modes, required tooling, and spare parts.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    disabled={isDiagnosing}
                    onClick={() => {
                      const openTicket = breakdowns.find((b) => b.status !== "resolved");
                      if (openTicket) handleRunAiDiagnosis(openTicket);
                    }}
                    className="h-8 text-xs gap-1.5 shrink-0 active:scale-[0.97]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {isDiagnosing ? "Diagnosing..." : "Diagnose Latest Open Ticket"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {aiDiagnosis && (
              <Card className="border-indigo-500/30 bg-indigo-500/5">
                <CardHeader className="pb-2 pt-3 px-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-indigo-500" />
                      AI Diagnosis — {aiDiagnosis.machineCode}
                    </CardTitle>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      Source: {aiDiagnosis.result.source} | Confidence: {Math.round(aiDiagnosis.result.confidence * 100)}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-3 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {aiDiagnosis.result.failure_modes.map((fm, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-background/80 border border-border/70">
                        <div className="flex items-center justify-between font-bold text-foreground">
                          <span>{fm.name}</span>
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {Math.round(fm.probability * 100)}%
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-1">{fm.description}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded-xl bg-background/60 border border-border/60">
                      <span className="font-semibold text-foreground">Tools Needed:</span>{" "}
                      <span className="text-muted-foreground">{aiDiagnosis.result.tools_needed.join(", ")}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-background/60 border border-border/60">
                      <span className="font-semibold text-foreground">Parts Needed:</span>{" "}
                      <span className="text-muted-foreground">{aiDiagnosis.result.parts_needed.join(", ")}</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-medium">
                    Recommended Action: {aiDiagnosis.result.recommended_action}
                  </div>
                </CardContent>
              </Card>
            )}

            <MaintenanceBreakdownsTable
              breakdowns={breakdowns}
              onOpenReport={() => setIsBreakdownModalOpen(true)}
              onResolve={handleResolveBreakdown}
            />
          </div>
        )}

        {activeTab === "spares" && (
          <MaintenanceSparesTable spares={spares} />
        )}
      </div>

      {/* Modals */}
      <SchedulePMModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        onSchedule={handleSchedulePM}
      />

      <LogBreakdownModal
        isOpen={isBreakdownModalOpen}
        onClose={() => setIsBreakdownModalOpen(false)}
        onLogBreakdown={handleLogBreakdown}
      />

      <TechnicianSignoffModal
        isOpen={!!signingTask}
        task={signingTask}
        onClose={() => setSigningTask(null)}
        onSignOff={handleCompleteSignOff}
      />
    </MeshShell>
  );
}
