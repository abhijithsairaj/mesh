"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { ItemRequest } from "@/types/mesh-terminal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialToolItems } from "@/lib/mock-data";
import { ToolItem } from "@/types/mesh";
import {
  Wrench,
  Search,
  Plus,
  AlertOctagon,
  CheckCircle2,
  Calendar,
  Hourglass,
  Layers,
  PackageCheck,
  Check,
} from "lucide-react";

export default function ToolingStorePage() {
  const [tools] = useState<ToolItem[]>(initialToolItems);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [requests, setRequests] = useState<ItemRequest[]>([]);

  useEffect(() => {
    setRequests(MeshStore.getItemRequests());
    const unsub = MeshStore.subscribe(() => {
      setRequests(MeshStore.getItemRequests());
    });
    return unsub;
  }, []);

  const pendingRequests = requests.filter((r) => r.status === "pending" || r.status === "in_pull");

  const handleFulfillRequest = (id: string) => {
    MeshStore.fulfillItemRequest(id);
  };

  const filteredTools = tools.filter((tool) => {
    const matchesCategory = categoryFilter === "all" || tool.category === categoryFilter;
    const matchesSearch =
      tool.toolCode.toLowerCase().includes(search.toLowerCase()) ||
      tool.name.toLowerCase().includes(search.toLowerCase()) ||
      tool.spec.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Tools & Accessories Store (Tool Crib)
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Swiss CNC Whirling Inserts, Micro End Mills, EDM Brass Wire, Sinker Electrodes & Calibrated Gauges.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Register New Tool / Gauge
            </Button>
          </div>
        </div>

        {/* Status Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Active Cutting Tools</CardDescription>
              <CardTitle className="text-xl font-bold">52 In Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">11 Currently Loaded in Machines</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">EDM Wire & Electrodes</CardDescription>
              <CardTitle className="text-xl font-bold">20 Units</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-emerald-600 font-medium">Spools & T15 Torx Electrodes</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs flex items-center justify-between">
                <span>Calibration Status</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-xl font-bold text-emerald-600">All Valid</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Next calibration due in 96 days</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs flex items-center justify-between">
                <span>Tool Life Cycle Monitor</span>
                <Hourglass className="h-3.5 w-3.5 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-xl font-bold">47% Avg Life</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Auto-warning at 85% life limit</p>
            </CardContent>
          </Card>
        </div>

        {/* Live Requisitions & Shopfloor Demand Feed */}
        {pendingRequests.length > 0 && (
          <Card className="border-amber-500/40 bg-amber-500/5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-amber-700 dark:text-amber-400">
                  <PackageCheck className="h-4 w-4" />
                  Active Shopfloor Tooling & Insert Requisitions ({pendingRequests.length} Pending)
                </CardTitle>
                <Badge variant="warning" className="text-[10px]">
                  Requires Store Pull
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3 bg-card rounded-xl border border-border flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">{req.itemName}</span>
                        <Badge variant="outline" className="text-[9px] uppercase font-mono">
                          {req.urgency}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-3">
                        <span>Qty: <strong>{req.quantity} {req.unit}</strong></span>
                        <span>Operator: <strong>{req.requestedBy}</strong></span>
                        {req.runcardId && <span>Runcard: <strong className="font-mono">{req.runcardId}</strong></span>}
                      </div>
                    </div>

                    <Button
                      size="xs"
                      onClick={() => handleFulfillRequest(req.id)}
                      className="gap-1 text-xs shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      <Check className="h-3 w-3" /> Issue Tool
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filter and Table */}
        <Card>
          <CardHeader className="pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search tool code, type or spec..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 text-xs h-8"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-muted text-xs rounded-md px-2 py-1.5 border border-border outline-none font-medium text-foreground"
              >
                <option value="all">All Categories</option>
                <option value="thread_whirling_insert">Thread Whirling Rings</option>
                <option value="end_mill">Micro End Mills</option>
                <option value="edm_wire_spool">EDM Wire Spools</option>
                <option value="sinker_electrode">Sinker Electrodes</option>
                <option value="measuring_gauge">Measuring Gauges & Micrometers</option>
              </select>
            </div>
            <span className="text-xs text-muted-foreground">
              Showing {filteredTools.length} tools and instruments
            </span>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tool Code</TableHead>
                  <TableHead>Description & Specification</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Inventory (Stock / In-Use)</TableHead>
                  <TableHead>Tool Life / Calibration</TableHead>
                  <TableHead>Cabinet Location</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTools.map((tool) => {
                  const lifePercent =
                    tool.maxLifeHours && tool.lifeCycleUsageHours
                      ? Math.round((tool.lifeCycleUsageHours / tool.maxLifeHours) * 100)
                      : null;

                  return (
                    <TableRow key={tool.id}>
                      <TableCell className="font-semibold text-xs font-mono">
                        {tool.toolCode}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium">{tool.name}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{tool.spec}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {tool.category.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        <span className="font-bold">{tool.qtyInStock}</span> in crib /{" "}
                        <span className="text-primary font-medium">{tool.qtyInUse} active</span>
                      </TableCell>
                      <TableCell className="text-xs">
                        {tool.calibrationDue ? (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Due: {tool.calibrationDue}</span>
                            <Badge variant="success" className="text-[9px]">Calibrated</Badge>
                          </div>
                        ) : lifePercent !== null ? (
                          <div className="space-y-1 w-32">
                            <div className="flex justify-between text-[10px]">
                              <span>{tool.lifeCycleUsageHours}h / {tool.maxLifeHours}h</span>
                              <span className={lifePercent > 80 ? "text-amber-600 font-bold" : "text-muted-foreground"}>
                                {lifePercent}%
                              </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  lifePercent > 80 ? "bg-amber-500" : "bg-primary"
                                }`}
                                style={{ width: `${lifePercent}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-[10px]">Standard Wear</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {tool.cabinetLocation}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="secondary" size="xs" className="gap-1 text-[11px]">
                          Issue to Machine
                        </Button>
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
