"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MaintenanceTask, SparePart } from "@/types/mesh";
import { CheckCircle2, AlertOctagon, Plus, Package } from "lucide-react";

export interface BreakdownLog {
  id: string;
  machineCode: string;
  incidentType: string;
  severity: "critical" | "major" | "minor";
  reportedBy: string;
  symptomDescription: string;
  isLineHalted: boolean;
  loggedAt: string;
  status: "open" | "investigating" | "resolved";
}

export function MaintenancePMTable({
  tasks,
  pmFilter,
  onSetFilter,
  onOpenSignOff,
}: {
  tasks: MaintenanceTask[];
  pmFilter: string;
  onSetFilter: (filter: string) => void;
  onOpenSignOff: (task: MaintenanceTask) => void;
}) {
  return (
    <Card className="border-border/80">
      <CardHeader className="pb-3 border-b border-border/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <CardTitle className="text-base font-bold text-foreground">
            Scheduled Maintenance Routines
          </CardTitle>
          <CardDescription className="text-xs">
            Medical machine calibration and preventative care logs compliant with ISO 13485 Clause 6.3.
          </CardDescription>
        </div>
        <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg text-xs">
          {["all", "due", "upcoming", "completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => onSetFilter(tab)}
              className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                pmFilter === tab ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Machine</TableHead>
              <TableHead>Task Name & Criteria</TableHead>
              <TableHead>Frequency</TableHead>
              <TableHead>Last Serviced</TableHead>
              <TableHead>Next Due</TableHead>
              <TableHead>Technician</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell className="font-mono text-xs font-bold text-primary">
                  {task.machineCode}
                </TableCell>
                <TableCell>
                  <div className="text-xs font-semibold text-foreground">{task.taskName}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{task.notes}</div>
                </TableCell>
                <TableCell className="text-xs font-medium">
                  Every {task.frequencyDays}d
                </TableCell>
                <TableCell className="text-xs font-mono text-muted-foreground">
                  {task.lastServicedDate}
                </TableCell>
                <TableCell className="text-xs font-mono font-semibold">
                  {task.nextDueDate}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {task.technician}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      task.status === "completed"
                        ? "success"
                        : task.status === "due"
                        ? "warning"
                        : "outline"
                    }
                    className="text-[10px] capitalize font-bold"
                  >
                    {task.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {task.status !== "completed" ? (
                    <Button
                      size="xs"
                      onClick={() => onOpenSignOff(task)}
                      className="gap-1 text-xs active:scale-[0.95]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Sign Maintenance
                    </Button>
                  ) : (
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center justify-end gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                    </span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function MaintenanceBreakdownsTable({
  breakdowns,
  onOpenReport,
  onResolve,
}: {
  breakdowns: BreakdownLog[];
  onOpenReport: () => void;
  onResolve: (id: string) => void;
}) {
  return (
    <Card className="border-border/80">
      <CardHeader className="pb-3 border-b border-border/80 flex items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-rose-600" />
            Corrective Maintenance & Unplanned Stoppages
          </CardTitle>
          <CardDescription className="text-xs">
            Real-time breakdown alerts, spindle failure diagnosis, and repair disposition.
          </CardDescription>
        </div>
        <Button size="xs" variant="destructive" onClick={onOpenReport} className="gap-1 text-xs">
          <Plus className="h-3.5 w-3.5" /> Report Breakdown
        </Button>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Machine</TableHead>
              <TableHead>Alarm / Failure Mode</TableHead>
              <TableHead>Reported By</TableHead>
              <TableHead>Logged At</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Line Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {breakdowns.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-mono text-xs font-bold text-rose-600">
                  {b.machineCode}
                </TableCell>
                <TableCell>
                  <div className="font-semibold text-foreground text-xs">{b.incidentType}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{b.symptomDescription}</div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{b.reportedBy}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{b.loggedAt}</TableCell>
                <TableCell>
                  <Badge
                    variant={b.severity === "critical" ? "destructive" : "warning"}
                    className="text-[9px] uppercase font-bold"
                  >
                    {b.severity}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={b.isLineHalted ? "destructive" : "outline"} className="text-[9px]">
                    {b.isLineHalted ? "Line Halted" : "Operating with Caution"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {b.status !== "resolved" ? (
                    <Button
                      size="xs"
                      onClick={() => onResolve(b.id)}
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1 active:scale-[0.95]"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Mark Cleared
                    </Button>
                  ) : (
                    <span className="text-[11px] text-emerald-600 font-medium">Repaired & Cleared</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export function MaintenanceSparesTable({ spares }: { spares: SparePart[] }) {
  return (
    <Card className="border-border/80">
      <CardHeader className="pb-3 border-b border-border/80">
        <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
          <Package className="h-4 w-4 text-primary" />
          Machine Spares & Consumables Depot
        </CardTitle>
        <CardDescription className="text-xs">
          Critical wear parts: Wire EDM paper filters, mixed-bed de-ionizing resin, Star Swiss ceramic guide bushings.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Part Code</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Applicable Machine</TableHead>
              <TableHead>In-Stock / Reorder</TableHead>
              <TableHead>Unit Cost</TableHead>
              <TableHead>Storage Bin</TableHead>
              <TableHead className="text-right">Stock Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {spares.map((spare) => {
              const isLow = spare.stockQty <= spare.minReorderQty;
              return (
                <TableRow key={spare.id}>
                  <TableCell className="font-mono text-xs font-bold text-primary">
                    {spare.partCode}
                  </TableCell>
                  <TableCell className="text-xs font-medium text-foreground">
                    {spare.name}
                  </TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">
                    {spare.machineApplicable}
                  </TableCell>
                  <TableCell className="text-xs font-mono">
                    <span className="font-bold">{spare.stockQty}</span> / min {spare.minReorderQty} units
                  </TableCell>
                  <TableCell className="text-xs font-mono font-semibold">
                    ₹{spare.unitCostINR.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {spare.storageBin}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={isLow ? "warning" : "success"} className="text-[10px]">
                      {isLow ? "Reorder Warning" : "Optimal Stock"}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
