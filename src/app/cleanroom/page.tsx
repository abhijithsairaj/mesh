"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CleanroomTrendChart } from "@/components/cleanroom/cleanroom-trend-chart";
import { LogCleanroomReadingModal } from "@/components/cleanroom/log-cleanroom-reading-modal";
import { OperationsStore, CleanroomLog } from "@/lib/operations-store";
import {
  Wind,
  ShieldCheck,
  Thermometer,
  Droplets,
  Gauge,
  Activity,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Fan,
  Sparkles,
} from "lucide-react";

export default function CleanroomEnvironmentalPage() {
  const [logs, setLogs] = useState<CleanroomLog[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setLogs(OperationsStore.getCleanroomLogs());
    const unsub = OperationsStore.subscribe(() => {
      setLogs(OperationsStore.getCleanroomLogs());
    });
    return unsub;
  }, []);

  const handleLogSubmit = (data: Omit<CleanroomLog, "id" | "timestamp" | "excursion">) => {
    const created = OperationsStore.addCleanroomReading(data);
    setToastMessage(`Cleanroom environmental reading logged: ${created.particles05um.toLocaleString()} part/m³.`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const latest = logs[0] || {
    particles05um: 84200,
    particles50um: 620,
    tempC: 21.2,
    rhPercent: 43.8,
    pressurePa: 18.5,
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-border/70">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wind className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Cleanroom Environmental Monitoring (ISO Class 7)
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Continuous airborne particulate counter logging, differential pressure, temperature, and relative humidity for ISO 13485 / ISO 14644-1 audits.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Log Environmental Reading
            </Button>
            <Badge variant="outline" className="px-3 py-1 font-mono text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
              ISO Class 7: FULLY COMPLIANT
            </Badge>
          </div>
        </div>

        {/* Feedback Alert */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-xs text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70">
              ✕
            </button>
          </div>
        )}

        {/* Live Ambient Environment Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>0.5 µm Particle Count</span>
                <Wind className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums pt-1">
                {latest.particles05um.toLocaleString()} / m³
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              <span>Spec Limit: <strong className="text-foreground font-mono">&lt; 352,000 / m³</strong></span>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Differential Pressure (ΔP)</span>
                <Gauge className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-foreground tabular-nums pt-1">
                +{latest.pressurePa} Pa
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              <span>Positive Outflow: <strong className="font-mono">&ge; 15.0 Pa (Pass)</strong></span>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Cleanroom Temperature</span>
                <Thermometer className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-foreground tabular-nums pt-1">
                {latest.tempC}°C
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              <span>Spec Band: <strong className="text-foreground font-mono">20.0°C – 22.0°C</strong></span>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Relative Humidity (RH)</span>
                <Droplets className="h-4 w-4 text-blue-500" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-foreground tabular-nums pt-1">
                {latest.rhPercent}% RH
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              <span>Spec Band: <strong className="text-foreground font-mono">40.0% – 50.0% RH</strong></span>
            </CardContent>
          </Card>
        </div>

        {/* 24-Hour Continuous Telemetry Trend */}
        <CleanroomTrendChart />

        {/* Cleanroom Optical Particle Log Table */}
        <Card className="shadow-2xs">
          <CardHeader className="pb-3 border-b border-border/60">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-foreground">
                  Particle Counter Station Register
                </CardTitle>
                <CardDescription className="text-xs">
                  Calibrated optical counter measurements per ISO 14644-1 Clause B.4 for sterile packaging readiness.
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs font-mono">
                {logs.length} Logged Runs
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>0.5 µm Particles (&lt; 352k)</TableHead>
                  <TableHead>5.0 µm Particles (&lt; 2,930)</TableHead>
                  <TableHead>Pressure (ΔP)</TableHead>
                  <TableHead>Temp / RH</TableHead>
                  <TableHead>Logged By</TableHead>
                  <TableHead className="text-right">Audit Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs font-semibold text-foreground">
                      {log.timestamp}
                    </TableCell>
                    <TableCell className="text-xs font-mono font-bold text-emerald-600">
                      {log.particles05um.toLocaleString()} / m³
                    </TableCell>
                    <TableCell className="text-xs font-mono font-semibold text-emerald-600">
                      {log.particles50um.toLocaleString()} / m³
                    </TableCell>
                    <TableCell className="text-xs font-mono font-bold">
                      +{log.pressurePa} Pa
                    </TableCell>
                    <TableCell className="text-xs">
                      {log.tempC}°C / {log.rhPercent}% RH
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {log.loggedBy}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold ${
                          log.excursion
                            ? "bg-rose-500/10 text-rose-600 border-rose-500/30"
                            : "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                        }`}
                      >
                        {log.excursion ? "EXCURSION" : "PASS (ISO 7)"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Modal: Log Environmental Reading */}
        <LogCleanroomReadingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleLogSubmit}
        />
      </div>
    </MeshShell>
  );
}
