"use client";

import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CalendarClock,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Plus,
  Play,
  ArrowRight,
} from "lucide-react";

export default function SupervisorDispatchPage() {
  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Supervisor Shift Planning & Dispatch Board
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Shift Rostering, Operator Skill Matrix, Machine Station Assignment & Line Clearance Checks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Allocate Shift Roster
            </Button>
          </div>
        </div>

        {/* Shift Roster & Line Clearance Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-emerald-600" />
                Shift 1 Roster (Active: 07:00 - 15:30)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center">
                <span>Arun Nair</span>
                <Badge variant="outline">5-Axis VMC Lead</Badge>
              </div>
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center">
                <span>K. Anand</span>
                <Badge variant="outline">Swiss CNC Specialist</Badge>
              </div>
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center">
                <span>M. Faisal</span>
                <Badge variant="outline">Wire & Sinker EDM</Badge>
              </div>
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center">
                <span>Sneha Patel</span>
                <Badge variant="outline">Laser Marking & UDI</Badge>
              </div>
              <div className="p-2 bg-muted/40 rounded flex justify-between items-center">
                <span>S. Murugan</span>
                <Badge variant="outline">Geedee Lathe / Toolroom</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border md:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Line Clearance Protocols (Pre-Shift Checklist)
              </CardTitle>
              <CardDescription className="text-xs">
                Mandatory verification to ensure zero cross-contamination of previous job parts, chips, or labels.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="p-3 bg-muted/30 rounded-lg space-y-2">
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>Star Swiss CNC: Swarf pan emptied, titanium chips segregated from stainless</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>5-Axis VMC: Coolant concentration verified at 9.5% Brix via optical refractometer</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>Wire EDM: De-ionized water resistivity checked (&gt; 14 MΩ·cm)</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>Deburring & Cleaning benches: All prior lot tags removed</span>
                </label>
              </div>
              <div className="text-[11px] text-muted-foreground flex justify-between items-center">
                <span>Supervisor on Duty: <strong>G. Venkatesh (Shopfloor Head)</strong></span>
                <Badge variant="success">Line Clearance Approved</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MeshShell>
  );
}
