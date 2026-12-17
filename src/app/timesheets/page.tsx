"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OperatorTimeRecord, Machine, Runcard } from "@/types/mesh";
import { TerminalOperator } from "@/types/mesh-terminal";
import { TimesheetStore } from "@/lib/timesheet-store";
import { ShiftTimerStore } from "@/lib/timer-store";
import { OperatorStore, defaultBaseOperators } from "@/lib/operator-store";
import { MeshStore } from "@/lib/mesh-store";
import {
  Timer,
  Play,
  Pause,
  Square,
  Clock,
  UserCheck,
  Cpu,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
} from "lucide-react";

export default function TimesheetsPage() {
  const [records, setRecords] = useState<OperatorTimeRecord[]>([]);
  const [roster, setRoster] = useState<TerminalOperator[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [runcards, setRuncards] = useState<Runcard[]>([]);
  const [activeOperator, setActiveOperator] = useState<TerminalOperator>(defaultBaseOperators[0]);

  // Kiosk punch-card state
  const [selectedStation, setSelectedStation] = useState("VMC-5AX-01");
  const [selectedOperator, setSelectedOperator] = useState("Arun Nair (EMP-001)");
  const [selectedRuncard, setSelectedRuncard] = useState("RC-2026-001");
  const [selectedActivity, setSelectedActivity] = useState<"setup" | "run" | "inspection" | "maintenance_cleaning">("run");

  // Timer running state synchronized with ShiftTimerStore
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(2580);
  const [currentSessionStart, setCurrentSessionStart] = useState("10:45 AM");

  useEffect(() => {
    const syncOp = () => {
      const activeOp = OperatorStore.getActiveOperator();
      setRoster(OperatorStore.getRoster());
      if (activeOp) {
        setActiveOperator(activeOp);
        setSelectedOperator(`${activeOp.name} (${activeOp.badgeId})`);
      }
    };
    syncOp();
    const unsubOp = OperatorStore.subscribe(syncOp);

    setMachines(MeshStore.getMachines());
    setRuncards(MeshStore.getRuncards());
    const unsubMesh = MeshStore.subscribe(() => {
      setMachines(MeshStore.getMachines());
      setRuncards(MeshStore.getRuncards());
    });

    setRecords(TimesheetStore.getRecords());
    const unsubTimesheet = TimesheetStore.subscribe(() => {
      setRecords(TimesheetStore.getRecords());
    });

    const timerState = ShiftTimerStore.getState();
    setIsTimerRunning(timerState.isRunning);
    setElapsedSeconds(timerState.elapsedSeconds);

    const unsubTimer = ShiftTimerStore.subscribe(() => {
      const state = ShiftTimerStore.getState();
      setIsTimerRunning(state.isRunning);
      setElapsedSeconds(state.elapsedSeconds);
    });

    const opHandler = (e: CustomEvent<TerminalOperator>) => {
      if (e.detail) {
        setActiveOperator(e.detail);
        setSelectedOperator(`${e.detail.name} (${e.detail.badgeId})`);
      }
    };
    window.addEventListener("mesh-operator-changed", opHandler as EventListener);

    return () => {
      unsubOp();
      unsubMesh();
      unsubTimesheet();
      unsubTimer();
      window.removeEventListener("mesh-operator-changed", opHandler as EventListener);
    };
  }, []);

  const formatTimer = (totalSeconds: number) => {
    return ShiftTimerStore.formatTimer(totalSeconds);
  };

  const handleClockIn = () => {
    ShiftTimerStore.setTimerRunning(true);
    setIsTimerRunning(true);
    const now = new Date();
    setCurrentSessionStart(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  };

  const handlePause = () => {
    ShiftTimerStore.setTimerRunning(false);
    setIsTimerRunning(false);
  };

  const handleClockOut = () => {
    const hours = +(elapsedSeconds / 3600).toFixed(2);
    const operatorParts = selectedOperator.split(" (");
    const opName = operatorParts[0];
    const badgeId = operatorParts[1]?.replace(")", "") || "OP-DEMO";

    const newRecord: OperatorTimeRecord = {
      id: `time-${Date.now().toString().slice(-4)}`,
      operatorName: opName,
      badgeId: badgeId,
      stationCode: selectedStation,
      runcardId: selectedRuncard,
      clockIn: currentSessionStart,
      clockOut: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      setupHours: selectedActivity === "setup" ? hours : 0,
      runHours: selectedActivity === "run" ? hours : 0,
      idleHours: 0,
      totalHours: hours,
      activityType: selectedActivity,
    };

    TimesheetStore.addRecord(newRecord);
    ShiftTimerStore.setTimerRunning(false);
    ShiftTimerStore.resetTimer();
    setIsTimerRunning(false);
    setElapsedSeconds(0);
  };

  const isOperatorScoped = activeOperator.role === "operator";
  const visibleRecords = isOperatorScoped
    ? records.filter(
        (r) =>
          r.badgeId === activeOperator.badgeId ||
          r.operatorName.toLowerCase().includes(activeOperator.name.toLowerCase())
      )
    : records;

  const totalLoggedHours = visibleRecords.reduce((sum, r) => sum + r.totalHours, 0);
  const totalRunHours = visibleRecords.reduce((sum, r) => sum + r.runHours, 0);
  const totalSetupHours = visibleRecords.reduce((sum, r) => sum + r.setupHours, 0);
  const runEfficiencyPct = ((totalRunHours / (totalLoggedHours || 1)) * 100).toFixed(1);
  const uniqueOperatorsCount = new Set(visibleRecords.map((r) => r.badgeId)).size;

  const handleExportCsv = () => {
    const headers = ["Badge ID", "Operator", "Station", "Runcard", "Activity", "Clock In", "Clock Out", "Setup (h)", "Run (h)", "Total (h)"];
    const rows = visibleRecords.map((r) => [
      r.badgeId,
      `"${r.operatorName}"`,
      r.stationCode,
      r.runcardId,
      r.activityType,
      r.clockIn,
      r.clockOut || "Active",
      r.setupHours.toFixed(2),
      r.runHours.toFixed(2),
      r.totalHours.toFixed(2),
    ]);
    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `operator_timesheets_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Timer className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Operator Timesheets & Activity Tracking
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Station punch kiosk, in-cycle machine run tracking, and setup-to-run labor efficiency logs linked to surgical runcards.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCsv} className="gap-1.5 text-xs active:scale-[0.97]">
              <Download className="h-3.5 w-3.5" />
              Export Timesheets (CSV)
            </Button>
          </div>
        </div>

        {/* High-Level Shopfloor Labor Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Total Shopfloor Hours Today</span>
                <Clock className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {totalLoggedHours.toFixed(2)} hrs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Across all manual & CNC stations</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Productive Run Efficiency</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                {runEfficiencyPct}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">Target: &gt; 70% in-cut run time</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Active Operators Clocked In</span>
                <UserCheck className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-blue-600 pt-1">
                {uniqueOperatorsCount} {uniqueOperatorsCount === 1 ? "Operator" : "Operators"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Shift 1 (07:00 – 15:30 IST)</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Setup & Tool Setting Hours</span>
                <Layers className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-amber-600 pt-1">
                {totalSetupHours.toFixed(2)} hrs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Tool offsets & fixture alignment</p>
            </CardContent>
          </Card>
        </div>

        {/* Live Station Punch Kiosk & Active Stopwatch */}
        <Card className="border-border/80 bg-gradient-to-r from-card/90 via-card/80 to-muted/30 shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Live Station Punch Kiosk
                </CardTitle>
                <CardDescription className="text-xs">
                  Clock in to an active CNC or manual workstation, tag the runcard, and log actual production cycle times.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono self-start sm:self-auto">
                {isTimerRunning ? "● ACTIVE TRACKING" : "STATION READY"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Station Selection */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Assigned Station
                </label>
                <select
                  value={selectedStation}
                  onChange={(e) => setSelectedStation(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {machines.map((m) => (
                    <option key={m.id} value={m.code}>
                      {m.code} ({m.name})
                    </option>
                  ))}
                </select>
              </div>

              {/* Operator Selection */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Operator Name & Badge
                </label>
                <select
                  value={selectedOperator}
                  onChange={(e) => setSelectedOperator(e.target.value)}
                  disabled={isOperatorScoped}
                  className="w-full h-10 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-70"
                >
                  {roster.map((op) => {
                    const label = `${op.name} (${op.badgeId})`;
                    return (
                      <option key={op.id} value={label}>
                        {label} — {op.role.toUpperCase()}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Active Runcard */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Linked Runcard
                </label>
                <select
                  value={selectedRuncard}
                  onChange={(e) => setSelectedRuncard(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {runcards.map((rc) => (
                    <option key={rc.id} value={rc.id}>
                      {rc.id} ({rc.productName})
                    </option>
                  ))}
                </select>
              </div>

              {/* Activity Type */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Activity Mode
                </label>
                <select
                  value={selectedActivity}
                  onChange={(e) => setSelectedActivity(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="run">Active Machine Run (Cutting / In-Cycle)</option>
                  <option value="setup">Tool Setting & Fixture Setup</option>
                  <option value="inspection">In-Process QC Gauging</option>
                  <option value="maintenance_cleaning">Chip Cleaning & Daily PM</option>
                </select>
              </div>
            </div>

            {/* Stopwatch Timer Display & Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl bg-card border border-border/80 gap-4 shadow-2xs">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-mono font-black text-foreground tracking-wider">
                    {formatTimer(elapsedSeconds)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Started at: <span className="font-semibold text-foreground">{currentSessionStart}</span> | Mode: <span className="uppercase font-mono text-[11px] text-primary">{selectedActivity}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {!isTimerRunning ? (
                  <Button
                    onClick={handleClockIn}
                    className="gap-2 font-semibold shadow-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <Play className="h-4 w-4" /> Clock In / Start Timer
                  </Button>
                ) : (
                  <Button
                    onClick={handlePause}
                    variant="outline"
                    className="gap-2 font-semibold border-amber-500/50 text-amber-600 hover:bg-amber-500/10"
                  >
                    <Pause className="h-4 w-4" /> Pause
                  </Button>
                )}

                <Button
                  onClick={handleClockOut}
                  disabled={elapsedSeconds === 0}
                  variant="outline"
                  className="gap-2 text-xs border-border/80 hover:bg-destructive/10 hover:text-destructive"
                >
                  <Square className="h-3.5 w-3.5" /> Clock Out & Log
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Timesheet Daily Ledger Table */}
        <Card className="bg-card/90 border-border/80 shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold">Operator Punch Card & Time Ledger</CardTitle>
                <CardDescription className="text-xs">
                  Auditable timestamp logs correlating labor minutes to medical device production runcards.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono">
                Shift Records: {visibleRecords.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Badge ID</TableHead>
                  <TableHead>Operator</TableHead>
                  <TableHead>Station</TableHead>
                  <TableHead>Linked Runcard</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead>Clock In</TableHead>
                  <TableHead>Clock Out</TableHead>
                  <TableHead className="text-right">Setup (h)</TableHead>
                  <TableHead className="text-right">Run (h)</TableHead>
                  <TableHead className="text-right">Total (h)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRecords.map((rec) => (
                  <TableRow key={rec.id}>
                    <TableCell className="font-mono text-xs font-bold text-foreground">
                      {rec.badgeId}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-xs text-foreground">{rec.operatorName}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-mono bg-muted/40">
                        {rec.stationCode}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-primary font-semibold">
                      {rec.runcardId}
                    </TableCell>
                    <TableCell>
                      {rec.activityType === "run" && (
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                          In-Cycle Run
                        </Badge>
                      )}
                      {rec.activityType === "setup" && (
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-xs">
                          Setup / Offsets
                        </Badge>
                      )}
                      {rec.activityType === "inspection" && (
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-xs">
                          QC Gauging
                        </Badge>
                      )}
                      {rec.activityType === "maintenance_cleaning" && (
                        <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/30 text-xs">
                          Cleaning / PM
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">{rec.clockIn}</TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">{rec.clockOut || "Active..."}</TableCell>
                    <TableCell className="text-right font-mono text-xs">{rec.setupHours.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                      {rec.runHours.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-extrabold text-foreground">
                      {rec.totalHours.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MeshShell>
  );
}
