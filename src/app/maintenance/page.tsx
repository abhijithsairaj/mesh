"use client";

import { useState } from "react";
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

const initialBreakdowns: BreakdownLog[] = [
  {
    id: "cm-01",
    machineCode: "SWISS-01",
    incidentType: "High Spindle Vibration (Axis S1)",
    severity: "critical",
    reportedBy: "Rajesh Varma (Lead Machinist)",
    symptomDescription: "Vibration sensor detected 4.2 mm/s RMS at 8000 RPM during roughing cycle. Spindle feed stopped.",
    isLineHalted: true,
    loggedAt: "2026-11-12 11:45",
    status: "investigating",
  },
  {
    id: "cm-02",
    machineCode: "EDM-01",
    incidentType: "De-ionizing Resistivity Low (Below 5 MOhm-cm)",
    severity: "major",
    reportedBy: "Sunil Rao (EDM Operator)",
    symptomDescription: "Mixed bed resin capacity saturated. Wire cut surface finish cloudy.",
    isLineHalted: false,
    loggedAt: "2026-11-11 16:20",
    status: "open",
  },
];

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
    setTasks((prev) => [newTask, ...prev]);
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
    setBreakdowns((prev) => [newLog, ...prev]);
    showToast(`Breakdown ticket dispatched for ${data.machineCode}`);
    setActiveTab("breakdowns");
  };

  const handleCompleteSignOff = (
    taskId: string,
    _pin: string,
    reading: string,
    notes: string
  ) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: "completed",
              lastServicedDate: new Date().toISOString().substring(0, 10),
              nextDueDate: new Date(Date.now() + t.frequencyDays * 86400000).toISOString().substring(0, 10),
              notes: `${t.notes} | Sign-Off: ${reading} - ${notes}`,
            }
          : t
      )
    );
    showToast("Maintenance routine signed off with electronic verification");
  };

  const handleResolveBreakdown = (id: string) => {
    setBreakdowns((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "resolved" } : b))
    );
    showToast("Breakdown ticket marked resolved");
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
          <MaintenanceBreakdownsTable
            breakdowns={breakdowns}
            onOpenReport={() => setIsBreakdownModalOpen(true)}
            onResolve={handleResolveBreakdown}
          />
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
