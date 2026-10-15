"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialCleaningBatches } from "@/lib/mock-data";
import { CleaningBatch } from "@/types/mesh";
import {
  Droplets,
  Timer,
  Thermometer,
  Zap,
  CheckCircle2,
  Plus,
  Play,
  RotateCcw,
} from "lucide-react";

export default function CleaningPassivationPage() {
  const [batches, setBatches] = useState<CleaningBatch[]>(initialCleaningBatches);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Multi-Stage Ultrasonic Cleaning & Passivation
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              ASTM F86 Medical Passivation, Ultrasonic Alkaline Degreasing & DI Cascade Rinsing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Start New Cleaning Basket / Batch
            </Button>
          </div>
        </div>

        {/* Tank Stage Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Tank 1: Ultrasonic Degrease</CardDescription>
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span>Alkaline 5%</span>
                <Badge variant="success" className="text-[10px]">Active 50°C</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-muted-foreground space-y-1">
              <div>Frequency: <strong>40 kHz</strong></div>
              <div>Duration: <strong>15 minutes</strong></div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Tank 2: DI Water Cascade</CardDescription>
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span>DI Rinse 1 & 2</span>
                <Badge variant="success" className="text-[10px]">1.2 µS/cm</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-muted-foreground space-y-1">
              <div>Conductivity: <strong>&lt; 5.0 µS/cm (Valid)</strong></div>
              <div>Counter-current flow: <strong>Continuous</strong></div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Tank 3: ASTM F86 Passivation</CardDescription>
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span>Nitric / Citric Bath</span>
                <Badge variant="success" className="text-[10px]">55°C / 20% Conc</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-muted-foreground space-y-1">
              <div>Oxide film passivated</div>
              <div>Submersion: <strong>30 minutes</strong></div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Tank 4: HEPA Drying Chamber</CardDescription>
              <CardTitle className="text-lg font-bold flex items-center justify-between">
                <span>Clean Air Dry</span>
                <Badge variant="outline" className="text-[10px]">ISO Class 7 Air</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] text-muted-foreground space-y-1">
              <div>Temperature: <strong>65°C</strong></div>
              <div>Zero moisture residual</div>
            </CardContent>
          </Card>
        </div>

        {/* Cleaning Batches Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Active & Completed Cleaning Batches</CardTitle>
            <CardDescription className="text-xs">
              Every surgical implant must be chemically passivated and ultrasonically cleaned before packaging.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Batch Code</TableHead>
                  <TableHead>Process Type</TableHead>
                  <TableHead>Associated Runcards</TableHead>
                  <TableHead>Bath Temp</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>DI Water Quality</TableHead>
                  <TableHead>Operator</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.map((batch) => (
                  <TableRow key={batch.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {batch.batchCode}
                    </TableCell>
                    <TableCell className="text-xs capitalize font-medium">
                      {batch.cleaningType.replace(/_/g, " ")}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      {batch.runcardIds.join(", ")}
                    </TableCell>
                    <TableCell className="text-xs">
                      {batch.bathTemperatureC}°C
                    </TableCell>
                    <TableCell className="text-xs">
                      {batch.submersionMinutes} mins
                    </TableCell>
                    <TableCell className="text-xs font-medium text-emerald-600">
                      {batch.waterConductivityMicroSiemens} µS/cm
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {batch.operatorName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success" className="text-[10px]">
                        {batch.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="xs" className="gap-1 text-xs">
                        View Clean Log
                      </Button>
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
