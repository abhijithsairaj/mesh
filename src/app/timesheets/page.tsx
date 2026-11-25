"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialOperatorTimeRecords } from "@/lib/mock-data";
import { OperatorTimeRecord } from "@/types/mesh";
import { TimesheetStore } from "@/lib/timesheet-store";
import { ShiftTimerStore } from "@/lib/timer-store";
import { OperatorStore } from "@/lib/operator-store";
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
  const [records, setRecords] = useState<OperatorTimeRecord[]>(initialOperatorTimeRecords);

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
      if (activeOp) {
        setSelectedOperator(`${activeOp.name} (${activeOp.badgeId})`);
      }
    };
    syncOp();
    const unsubOp = OperatorStore.subscribe(syncOp);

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

    const opHandler = (e: any) => {
      if (e.detail) {
        setSelectedOperator(`${e.detail.name} (${e.detail.badgeId})`);
      }
    };
    window.addEventListener("mesh-operator-changed", opHandler);

    return () => {
      unsubOp();
      unsubTimesheet();
      unsubTimer();
      window.removeEventListener("mesh-operator-changed", opHandler);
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

  const totalLoggedHours = records.reduce((sum, r) => sum + r.totalHours, 0);
  const totalRunHours = records.reduce((sum, r) => sum + r.runHours, 0);
  const totalSetupHours = records.reduce((sum, r) => sum + r.setupHours, 0);
  const runEfficiencyPct = ((totalRunHours / (totalLoggedHours || 1)) * 100).toFixed(1);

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
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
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
                3 Operators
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
                  <option value="SWISS-01">SWISS-01 (Star Swiss Sliding Headstock)</option>
                  <option value="VMC-5AX-01">VMC-5AX-01 (DMG Mori 5-Axis VMC)</option>
                  <option value="WEDM-01">WEDM-01 (Sodick Wire Cutting EDM)</option>
                  <option value="SEDM-01">SEDM-01 (Sparking Sinker EDM)</option>
                  <option value="TURN-01">TURN-01 (Mazak CNC Turning Centre)</option>
                  <option value="LATHE-GD02">LATHE-GD02 (Geedee Precision Toolroom)</option>
                  <option value="GRD-01">GRD-01 (Surface & Cylindrical Grinding)</option>
                  <option value="DEBURR-01">DEBURR-01 (Precision Deburring Station)</option>
                  <option value="LMARK-01">LMARK-01 (Fiber Laser Marking & UDI)</option>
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
                  className="w-full h-10 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="Arun Nair (OP-881)">Arun Nair (OP-881) — Senior CNC</option>
                  <option value="K. Anand (OP-882)">K. Anand (OP-882) — Swiss Lead</option>
                  <option value="M. Faisal (OP-884)">M. Faisal (OP-884) — Wire EDM</option>
                  <option value="Sneha Patel (OP-885)">Sneha Patel (OP-885) — Laser / Finishing</option>
                  <option value="Sunil Verma (CL-202)">Sunil Verma (CL-202) — Cleanroom Tech</option>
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
                  <option value="RC-2026-001">RC-2026-001 (Patient 3D Cranial Ti)</option>
                  <option value="RC-2026-002">RC-2026-002 (Cervical Cage PEEK 12mm)</option>
                  <option value="RC-2026-003">RC-2026-003 (Distal Radius Plate 5-Hole)</option>
                  <option value="RC-2026-005">RC-2026-005 (Cortical Screws 3.5mm)</option>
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
                Shift 1 Records: {records.length}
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
                {records.map((rec) => (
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
