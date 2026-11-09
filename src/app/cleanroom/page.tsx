"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialCleanroomEnvLogs } from "@/lib/mock-data";
import { CleanroomEnvLog } from "@/types/mesh";
import { CleanroomTrendChart } from "@/components/cleanroom/cleanroom-trend-chart";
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
} from "lucide-react";

export default function CleanroomEnvironmentalPage() {
  const [logs] = useState<CleanroomEnvLog[]>(initialCleanroomEnvLogs);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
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
            <Badge variant="success" className="px-3 py-1 font-mono text-xs">
              ISO Class 7: FULLY COMPLIANT
            </Badge>
          </div>
        </div>

        {/* Live Ambient Environment Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>0.5 µm Particle Count</span>
                <Wind className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums pt-1">
                84,200 / m³
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              <span>Spec Limit: <strong className="text-foreground font-mono">&lt; 352,000 / m³</strong> (76% margin)</span>
            </CardContent>
          </Card>

          <Card className="bg-card border-border/70 shadow-xs">
            <CardHeader className="pb-1.5">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Differential Pressure (ΔP)</span>
                <Gauge className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold font-mono tracking-tight text-foreground tabular-nums pt-1">
                +18.5 Pa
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
                21.2°C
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
                43.8% RH
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
              <span>Spec Band: <strong className="text-foreground font-mono">40.0% – 50.0% RH</strong></span>
            </CardContent>
          </Card>
        </div>

        {/* 24-Hour Continuous Telemetry Trend */}
        <CleanroomTrendChart />

        {/* HEPA Fan Filter Units (FFU) Array Status */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: "FFU-01", zone: "Airlock & Gowning", velocity: "0.45 m/s", dropPa: 135, status: "optimal" },
            { id: "FFU-02", zone: "Sterile Sealing Bench", velocity: "0.48 m/s", dropPa: 142, status: "optimal" },
            { id: "FFU-03", zone: "Ultrasonic DI Tank", velocity: "0.44 m/s", dropPa: 138, status: "optimal" },
            { id: "FFU-04", zone: "Tyvek Inspection Station", velocity: "0.46 m/s", dropPa: 140, status: "optimal" },
          ].map((ffu) => (
            <div key={ffu.id} className="p-3 rounded-xl bg-card border border-border space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-foreground">
                  <Fan className="h-3.5 w-3.5 text-primary" />
                  <span>{ffu.id}</span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  99.995%
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground truncate">{ffu.zone}</p>
              <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/60 font-mono">
                <span>V: {ffu.velocity}</span>
                <span>ΔP: {ffu.dropPa} Pa</span>
              </div>
            </div>
          ))}
        </div>

        {/* Environmental Audit Sampling Table */}
        <Card className="border-border/80">
          <CardHeader className="pb-4 border-b border-border/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base font-bold text-foreground">
                Airborne Particle & Environmental Logs
              </CardTitle>
              <CardDescription className="text-xs">
                Calibrated optical counter measurements per ISO 14644-1 Clause B.4 for sterile packaging readiness.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Monitored Zone</TableHead>
                  <TableHead>0.5 µm Particles (Limit &lt; 352k)</TableHead>
                  <TableHead>5.0 µm Particles (Limit &lt; 2,930)</TableHead>
                  <TableHead>Differential Pressure</TableHead>
                  <TableHead>Temperature / RH</TableHead>
                  <TableHead>Sensor Instrument</TableHead>
                  <TableHead className="text-right">Audit Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs font-semibold text-foreground">
                      {log.timestamp}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {log.zone}
                    </TableCell>
                    <TableCell className="text-xs font-mono font-bold text-emerald-600">
                      {log.particles05MicronPerM3.toLocaleString()} / m³
                    </TableCell>
                    <TableCell className="text-xs font-mono font-semibold text-emerald-600">
                      {log.particles50MicronPerM3.toLocaleString()} / m³
                    </TableCell>
                    <TableCell className="text-xs font-mono font-bold">
                      +{log.pressureDifferentialPa} Pa
                    </TableCell>
                    <TableCell className="text-xs">
                      {log.tempCelsius}°C / {log.humidityPercent}% RH
                    </TableCell>
                    <TableCell className="text-[11px] text-muted-foreground max-w-xs truncate">
                      {log.recordedBy}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="success" className="text-[10px] font-bold">
                        PASS (ISO 7)
                      </Badge>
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
