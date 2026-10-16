"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialCleanroomEnvLogs } from "@/lib/mock-data";
import { CleanroomEnvLog } from "@/types/mesh";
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
} from "lucide-react";

export default function CleanroomEnvironmentalPage() {
  const [logs] = useState<CleanroomEnvLog[]>(initialCleanroomEnvLogs);

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wind className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Cleanroom Environmental Monitoring (ISO Class 7)
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>0.5 µm Particle Count</span>
                <Wind className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                84,200 / m³
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Spec Limit: <strong>&lt; 352,000 / m³</strong> (76% headroom)
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Differential Air Pressure (ΔP)</span>
                <Gauge className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                +18.5 Pa
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">
                Positive Outflow Spec: <strong>&ge; 15.0 Pa</strong>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Cleanroom Temperature</span>
                <Thermometer className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                21.2°C
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Spec: <strong>20.0°C – 22.0°C</strong>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Relative Humidity (RH)</span>
                <Droplets className="h-4 w-4 text-blue-500" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                43.8% RH
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Spec: <strong>40.0% – 50.0% RH</strong>
              </p>
            </CardContent>
          </Card>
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
