"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardStore } from "@/lib/dashboard-store";
import { ShiftTimerStore, DEFAULT_TIMER_STATE, ShiftTimerState } from "@/lib/timer-store";
import { DashboardWidgetConfig } from "@/types/mesh-dashboard";
import { CustomizeWidgetsModal } from "@/components/dashboard/customize-widgets-modal";
import { StrategicOkrWidget } from "@/components/dashboard/strategic-okr-widget";
import { MachineFloorWidget } from "@/components/dashboard/machine-floor-widget";
import { QuickLaunchpadWidget } from "@/components/dashboard/quick-launchpad-widget";
import { ProjectStore } from "@/lib/project-store";
import { InvoicingStore } from "@/lib/invoicing-store";
import { ExpensesStore } from "@/lib/expenses-store";
import { ClinicalStore } from "@/lib/clinical-store";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { useCompanyProfile } from "@/lib/company-profile-store";
import { MeshStore } from "@/lib/mesh-store";
import { InventoryStore } from "@/lib/inventory-store";
import { MaintenanceStore } from "@/lib/maintenance-store";
import { Machine, ToolItem } from "@/types/mesh";
import { TerminalOperator, ItemRequest } from "@/types/mesh-terminal";
import { ProjectTask, TaskSubitem } from "@/types/mesh-project";
import { Invoice } from "@/types/mesh-invoicing";
import { ExpenseClaim } from "@/types/mesh-expenses";
import { ClinicalCase } from "@/types/mesh-clinical";
import {
  LayoutDashboard,
  SlidersHorizontal,
  Play,
  Pause,
  Timer,
  CheckCircle2,
  Clock,
  Box,
  AlertTriangle,
  Receipt,
  Wallet,
  Stethoscope,
  MessageSquare,
  Cpu,
  ArrowRight,
  Plus,
  ShieldCheck,
  Building2,
} from "lucide-react";

export default function UserDashboardPage() {
  const companyProfile = useCompanyProfile();
  const [widgets, setWidgets] = useState<DashboardWidgetConfig[]>([]);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [operator, setOperator] = useState<TerminalOperator>(defaultBaseOperators[3]);
  const [mounted, setMounted] = useState(false);
  const [timerState, setTimerState] = useState<ShiftTimerState>(DEFAULT_TIMER_STATE);

  // Data states
  const [tasks, setTasks] = useState<ProjectTask[]>(ProjectStore.getTasks());
  const [invoices, setInvoices] = useState<Invoice[]>(InvoicingStore.getInvoices());
  const [expenses, setExpenses] = useState<ExpenseClaim[]>(ExpensesStore.getClaims());
  const [clinicalCases, setClinicalCases] = useState<ClinicalCase[]>(ClinicalStore.getCases());
  const [machines, setMachines] = useState<Machine[]>(MeshStore.getMachines());
  const [itemRequests, setItemRequests] = useState<ItemRequest[]>([]);
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [openBreakdownsCount, setOpenBreakdownsCount] = useState<number>(0);

  useEffect(() => {
    setMounted(true);
    setTimerState({ ...ShiftTimerStore.getState() });
    setWidgets(DashboardStore.getWidgets());
    setOperator(OperatorStore.getActiveOperator());
    setMachines(MeshStore.getMachines());
    setItemRequests(MeshStore.getItemRequests());
    setTools(InventoryStore.getToolItems());
    setOpenBreakdownsCount(MaintenanceStore.getBreakdowns().filter((b) => b.status === "open").length);

    const unsubDashboard = DashboardStore.subscribe(() => {
      setWidgets(DashboardStore.getWidgets());
    });

    const unsubTimer = ShiftTimerStore.subscribe(() => {
      setTimerState({ ...ShiftTimerStore.getState() });
    });

    const unsubOperator = OperatorStore.subscribe(() => {
      setOperator(OperatorStore.getActiveOperator());
    });

    const unsubProjects = ProjectStore.subscribe(() => setTasks(ProjectStore.getTasks()));
    const unsubInvoices = InvoicingStore.subscribe(() => setInvoices(InvoicingStore.getInvoices()));
    const unsubExpenses = ExpensesStore.subscribe(() => setExpenses(ExpensesStore.getClaims()));
    const unsubClinical = ClinicalStore.subscribe(() => setClinicalCases(ClinicalStore.getCases()));
    const unsubMesh = MeshStore.subscribe(() => {
      setMachines(MeshStore.getMachines());
      setItemRequests(MeshStore.getItemRequests());
    });
    const unsubInv = InventoryStore.subscribe(() => setTools(InventoryStore.getToolItems()));
    const unsubMaint = MaintenanceStore.subscribe(() =>
      setOpenBreakdownsCount(MaintenanceStore.getBreakdowns().filter((b) => b.status === "open").length)
    );

    return () => {
      unsubDashboard();
      unsubTimer();
      unsubOperator();
      unsubProjects();
      unsubInvoices();
      unsubExpenses();
      unsubClinical();
      unsubMesh();
      unsubInv();
      unsubMaint();
    };
  }, []);

  const isWidgetEnabled = (id: string) => widgets.find((w) => w.id === id)?.enabled ?? true;

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    ProjectStore.toggleSubtask(taskId, subtaskId);
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header with Greeting & Customization */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <LayoutDashboard className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-black tracking-tight text-foreground">Operational Cockpit</h1>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                Glancable Overview
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Welcome back, <span className="font-semibold text-foreground">{operator.name}</span> ({operator.role}). Shift 1 underway at <span className="text-foreground font-medium">{companyProfile.companyName}</span> ({companyProfile.facilityUnit}).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsCustomizeOpen(true)}
              className="gap-1.5 h-8 text-xs font-semibold border-border/80 hover:bg-muted/70 active:scale-[0.97]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Customize Widgets
            </Button>
          </div>
        </div>

        {/* 1. Live Timer & Shift Banner */}
        {isWidgetEnabled("live_timer") && (
          <Card className="rounded-2xl border border-primary/30 bg-primary/5 shadow-2xs p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => ShiftTimerStore.toggleTimer()}
                className={`h-11 w-11 rounded-xl flex items-center justify-center transition-transform active:scale-[0.95] ${
                  (mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning) ? "bg-amber-600 text-white shadow-xs" : "bg-emerald-600 text-white shadow-xs"
                }`}
                title={(mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning) ? "Pause Work Timer (Alt+T)" : "Start Work Timer (Alt+T)"}
              >
                {(mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning) ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current ml-0.5" />}
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xl font-black text-foreground tabular-nums" suppressHydrationWarning>
                    {mounted ? ShiftTimerStore.formatTimer(timerState.elapsedSeconds) : ShiftTimerStore.formatTimer(DEFAULT_TIMER_STATE.elapsedSeconds)}
                  </span>
                  <Badge variant="outline" className="text-[10px] bg-background font-mono" suppressHydrationWarning>
                    {(mounted ? timerState.isRunning : DEFAULT_TIMER_STATE.isRunning) ? "RECORDING" : "PAUSED"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Active Runcard: <span className="font-semibold text-foreground" suppressHydrationWarning>{mounted ? timerState.currentRuncard : DEFAULT_TIMER_STATE.currentRuncard}</span> (Titanium Cranial PSI Plate) · Station: <span className="font-semibold text-foreground">VMC-5AX-01</span>
                </p>
              </div>
            </div>

            {(operator.role === "operator" || operator.role === "supervisor" || operator.role === "admin") && (
              <div className="flex items-center gap-2">
                <Link href="/timesheets">
                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1 bg-background/80">
                    <Timer className="h-3.5 w-3.5 text-primary" /> Full Timesheets
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        )}

        {/* 2. Top Glancable KPI Metrics (Scoped by Role) */}
        {isWidgetEnabled("kpi_overview") && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="rounded-xl border border-border/80 bg-card/60 p-4 shadow-2xs">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">Shift Active Tasks</p>
              <p className="text-2xl font-black font-mono text-foreground mt-0.5">
                {tasks.filter((t: ProjectTask) => t.status !== "done").length} Active
              </p>
              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" /> {tasks.filter((t: ProjectTask) => t.status === "done").length} completed today
              </p>
            </Card>

            {(operator.role === "admin" || operator.role === "supervisor") && (
              <Card className="rounded-xl border border-border/80 bg-card/60 p-4 shadow-2xs">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Invoices Outstanding</p>
                <p className="text-2xl font-black font-mono text-amber-600 mt-0.5">
                  ₹{invoices.filter((i: Invoice) => i.status === "sent" || i.status === "overdue").reduce((s: number, i: Invoice) => s + (i.currency === "INR" ? i.totalAmount : i.totalAmount * 84), 0).toLocaleString()}
                </p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {invoices.filter((i: Invoice) => i.status === "paid").length} paid & reconciled
                </p>
              </Card>
            )}

            {operator.role !== "store" && (
              <Card className="rounded-xl border border-border/80 bg-card/60 p-4 shadow-2xs">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Machine Availability</p>
                <p className="text-2xl font-black font-mono text-emerald-600 mt-0.5 tabular-nums">
                  {machines.length > 0
                    ? `${((machines.filter((m) => m.status !== "maintenance" && m.status !== "offline").length / machines.length) * 100).toFixed(1)}%`
                    : "0.0%"}
                </p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {machines.filter((m) => m.status === "running").length} running · {machines.filter((m) => m.status === "maintenance").length} maintenance
                </p>
              </Card>
            )}

            {operator.role === "store" && (
              <>
                <Card className="rounded-xl border border-border/80 bg-card/60 p-4 shadow-2xs">
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase">Pending Requisitions</p>
                  <p className="text-2xl font-black font-mono text-amber-600 mt-0.5">
                    {itemRequests.filter((r) => r.status === "pending" || r.status === "in_pull").length} Open
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">Shopfloor tool & material pulls</p>
                </Card>
                <Card className="rounded-xl border border-border/80 bg-card/60 p-4 shadow-2xs">
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase">Tool Crib Par Alerts</p>
                  <p className="text-2xl font-black font-mono text-rose-600 mt-0.5">
                    {tools.filter((t) => t.qtyInStock <= t.parLevel).length} Low Stock
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">{tools.length} total catalog items</p>
                </Card>
              </>
            )}

            {operator.role === "maintenance" && (
              <Card className="rounded-xl border border-border/80 bg-card/60 p-4 shadow-2xs">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Open Breakdowns (CM)</p>
                <p className="text-2xl font-black font-mono text-rose-600 mt-0.5">{openBreakdownsCount} Active</p>
                <p className="text-[10px] text-muted-foreground mt-1">Corrective maintenance queue</p>
              </Card>
            )}

            {(operator.role === "admin" || operator.role === "supervisor") && (
              <Card className="rounded-xl border border-border/80 bg-card/60 p-4 shadow-2xs">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Clinical Clearances</p>
                <p className="text-2xl font-black font-mono text-primary mt-0.5">
                  {clinicalCases.filter((c: ClinicalCase) => c.status !== "implanted").length} Cases
                </p>
                <p className="text-[10px] text-muted-foreground mt-1">Hospital PSI queues</p>
              </Card>
            )}
          </div>
        )}

        {/* 3. Operational Action Launchpad */}
        {isWidgetEnabled("quick_actions") && <QuickLaunchpadWidget userRole={operator.role} />}

        {/* 4. Live Machine Floor Status Grid */}
        {isWidgetEnabled("fleet_status") && operator.role !== "store" && <MachineFloorWidget operator={operator} />}

        {/* 5. Strategic Facility Objectives & OKRs */}
        {(operator.role === "admin" || operator.role === "supervisor") && <StrategicOkrWidget />}

        {/* 5. Multi-Widget Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Widget: My Tasks */}
          {isWidgetEnabled("my_tasks") && (
            <Card className="rounded-2xl border border-border/80 shadow-xs flex flex-col">
              <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-border/60">
                <div>
                  <CardTitle className="text-sm font-bold text-foreground">Assigned Tasks & To-Do Checklists</CardTitle>
                  <CardDescription className="text-xs">Direct work items assigned to your station</CardDescription>
                </div>
                <Link href="/projects" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
                  Kanban Board <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent className="p-4 space-y-3 flex-1 overflow-y-auto max-h-72">
                {tasks.slice(0, 4).map((task: ProjectTask) => (
                  <div key={task.id} className="p-3 rounded-xl border border-border/70 bg-muted/20 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-semibold text-xs text-foreground">{task.title}</span>
                        <div className="text-[10px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                          <span className="font-mono text-primary">{task.projectId}</span>
                          <span>· Due {task.dueDate}</span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[9px] uppercase font-mono ${
                          task.priority === "urgent"
                            ? "bg-destructive/10 text-destructive border-destructive/20"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {task.priority}
                      </Badge>
                    </div>

                    {/* Subtasks */}
                    {task.subtasks && task.subtasks.length > 0 && (
                      <div className="space-y-1 pt-1 border-t border-border/50">
                        {task.subtasks.slice(0, 2).map((sub: TaskSubitem) => (
                          <label
                            key={sub.id}
                            className="flex items-center gap-2 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={sub.isCompleted}
                              onChange={() => handleToggleSubtask(task.id, sub.id)}
                              className="h-3.5 w-3.5 rounded-sm accent-primary cursor-pointer"
                            />
                            <span className={sub.isCompleted ? "line-through opacity-60" : "font-medium"}>
                              {sub.title}
                            </span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Widget: Machine Fleet Radar */}
          {isWidgetEnabled("fleet_status") && (
            <Card className="rounded-2xl border border-border/80 shadow-xs flex flex-col">
              <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-border/60">
                <div>
                  <CardTitle className="text-sm font-bold text-foreground">Machine Fleet Telemetry</CardTitle>
                  <CardDescription className="text-xs">Live CNC stations, spindle RPM, and status</CardDescription>
                </div>
                <Link href="/production" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
                  Fleet Kiosk <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent className="p-4 space-y-2.5 flex-1 overflow-y-auto max-h-72">
                {[
                  { code: "VMC-5AX-01", name: "DMG MORI 5-Axis VMC", status: "running", rpm: 18450, load: "72%" },
                  { code: "STAR-SWISS-01", name: "Star CNC Swiss Lathe", status: "running", rpm: 8200, load: "64%" },
                  { code: "WEDM-01", name: "Mitsubishi Wire EDM", status: "setup", rpm: 0, load: "Setup" },
                  { code: "LATHE-GD02", name: "Doosan Turning Center", status: "running", rpm: 4200, load: "58%" },
                ].map((station) => (
                  <div key={station.code} className="p-2.5 rounded-xl border border-border/60 bg-muted/20 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`h-2.5 w-2.5 rounded-full ${station.status === "running" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                      <div>
                        <span className="font-bold text-foreground font-mono">{station.code}</span>
                        <div className="text-[10px] text-muted-foreground">{station.name}</div>
                      </div>
                    </div>
                    <div className="text-right font-mono text-[11px]">
                      <div className="font-semibold text-foreground">{station.load}</div>
                      <div className="text-[10px] text-muted-foreground">{station.rpm > 0 ? `${station.rpm} RPM` : "Station Prep"}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Widget: Invoices Glance */}
          {isWidgetEnabled("invoicing_glance") && (
            <Card className="rounded-2xl border border-border/80 shadow-xs flex flex-col">
              <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-border/60">
                <div>
                  <CardTitle className="text-sm font-bold text-foreground">Invoicing & Collections</CardTitle>
                  <CardDescription className="text-xs">Recent hospital and OEM client billing</CardDescription>
                </div>
                <Link href="/invoices" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
                  All Invoices <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent className="p-4 space-y-2.5 flex-1 overflow-y-auto max-h-72">
                {invoices.slice(0, 3).map((inv) => (
                  <div key={inv.id} className="p-2.5 rounded-xl border border-border/60 bg-muted/20 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-primary">{inv.invoiceNumber}</span>
                      <div className="text-[11px] font-semibold text-foreground">{inv.clientName}</div>
                      <div className="text-[10px] text-muted-foreground">Due: {inv.dueDate}</div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-foreground">{inv.currency} {inv.totalAmount.toLocaleString()}</span>
                      <div>
                        <Badge
                          variant="outline"
                          className={`text-[9px] uppercase font-mono ${
                            inv.status === "paid" ? "text-emerald-600 bg-emerald-500/10" : "text-amber-600 bg-amber-500/10"
                          }`}
                        >
                          {inv.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Widget: Clinical Cases Glance */}
          {isWidgetEnabled("clinical_cases") && (
            <Card className="rounded-2xl border border-border/80 shadow-xs flex flex-col">
              <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-border/60">
                <div>
                  <CardTitle className="text-sm font-bold text-foreground">Urgent Clinical PSI Cases</CardTitle>
                  <CardDescription className="text-xs">Patient implant clearance queue</CardDescription>
                </div>
                <Link href="/clinical" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
                  Clinical Pipeline <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent className="p-4 space-y-2.5 flex-1 overflow-y-auto max-h-72">
                {clinicalCases.slice(0, 3).map((c) => (
                  <div key={c.id} className="p-2.5 rounded-xl border border-border/60 bg-muted/20 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-primary">{c.caseNumber}</span>
                        <span className="text-[10px] text-muted-foreground">({c.patientRefId})</span>
                      </div>
                      <div className="font-semibold text-foreground">{c.procedureType}</div>
                      <div className="text-[10px] text-muted-foreground">{c.hospitalName} · Dr. {c.leadSurgeon}</div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="text-[9px] uppercase font-mono bg-primary/10 text-primary">
                        {c.status.replace("_", " ")}
                      </Badge>
                      <div className="text-[10px] text-muted-foreground mt-0.5">Surgery: {c.plannedSurgeryDate}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <CustomizeWidgetsModal
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        widgets={widgets}
      />
    </MeshShell>
  );
}
