"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialMaintenanceTasks, initialSpareParts, initialMachines } from "@/lib/mock-data";
import { MaintenanceTask, SparePart } from "@/types/mesh";
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  Search,
  Plus,
  Clock,
  ShieldCheck,
  Package,
} from "lucide-react";

export default function MaintenancePage() {
  const [tasks, setTasks] = useState<MaintenanceTask[]>(initialMaintenanceTasks);
  const [spares] = useState<SparePart[]>(initialSpareParts);
  const [filter, setFilter] = useState<string>("all");

  const handleCompleteTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: "completed",
              lastServicedDate: new Date().toISOString().substring(0, 10),
              nextDueDate: new Date(Date.now() + t.frequencyDays * 86400000).toISOString().substring(0, 10),
            }
          : t
      )
    );
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === "all") return true;
    return t.status === filter;
  });

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wrench className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Machine Preventative Maintenance (PM) & Spares
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Scheduled PM cycles, spindle servicing, Wire EDM resin/filters, Swiss guide bushings, and spare parts inventory.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Schedule Maintenance Task
            </Button>
          </div>
        </div>

        {/* Top Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Active PM Tasks</span>
                <Clock className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {tasks.length} Routines
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Fleet-wide maintenance cycles</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Due for Servicing</span>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-amber-600 pt-1">
                {tasks.filter((t) => t.status === "due").length} Machines
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-amber-600 font-medium">Swiss-01 & Wire EDM-01 Due</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Spares In Stock</span>
                <Package className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                {spares.reduce((sum, s) => sum + s.stockQty, 0)} Units
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Filters, resin drums, ceramic bushings</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Fleet Availability</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                97.5%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">Zero unplanned breakdowns</p>
            </CardContent>
          </Card>
        </div>

        {/* Preventative Maintenance Table */}
        <Card className="border-border/80">
          <CardHeader className="pb-4 border-b border-border/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base font-bold text-foreground">
                Scheduled Maintenance Routines
              </CardTitle>
              <CardDescription className="text-xs">
                Medical machine calibration and preventative care logs compliant with ISO 13485 Clause 6.3.
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-lg text-xs">
              {["all", "due", "upcoming", "completed"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1 rounded-md capitalize font-medium transition-colors duration-100 ease-out ${
                    filter === tab ? "bg-background text-foreground shadow-xs font-bold" : "text-muted-foreground"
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
                  <TableHead>Task Name & Category</TableHead>
                  <TableHead>Cycle Frequency</TableHead>
                  <TableHead>Last Serviced</TableHead>
                  <TableHead>Next Due Date</TableHead>
                  <TableHead>Assigned Technician</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {task.machineCode}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-semibold text-foreground">{task.taskName}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">{task.notes}</div>
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      Every {task.frequencyDays} days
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
                          onClick={() => handleCompleteTask(task.id)}
                          className="gap-1 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Sign Maintenance
                        </Button>
                      ) : (
                        <span className="text-[11px] text-emerald-600 font-medium">Serviced</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Spare Parts Inventory Depot */}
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
                  <TableHead>In-Stock / Reorder Level</TableHead>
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
      </div>
    </MeshShell>
  );
}
