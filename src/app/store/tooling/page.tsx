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
import { InventoryStore } from "@/lib/inventory-store";
import { ToolRequisitionsCard } from "@/components/store/tool-requisitions-card";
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
  RotateCcw,
  X,
} from "lucide-react";

export default function ToolingStorePage() {
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [requests, setRequests] = useState<ItemRequest[]>([]);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Tool Form State
  const [newToolCode, setNewToolCode] = useState("EM-088");
  const [newToolName, setNewToolName] = useState("Diamond-Like Carbon (DLC) Endmill Dia 1.5mm");
  const [newToolCategory, setNewToolCategory] = useState<ToolItem["category"]>("end_mill");
  const [newToolSpec, setNewToolSpec] = useState("2-Flute Micro Solid Carbide DLC Coated R0.05");
  const [newStockQty, setNewStockQty] = useState(10);
  const [newCabinetLoc, setNewCabinetLoc] = useState("Cabinet C-03");

  useEffect(() => {
    setTools(InventoryStore.getToolItems());
    setRequests(MeshStore.getItemRequests());
    const unsubTools = InventoryStore.subscribe(() => {
      setTools(InventoryStore.getToolItems());
    });
    const unsubMesh = MeshStore.subscribe(() => {
      setRequests(MeshStore.getItemRequests());
    });
    return () => {
      unsubTools();
      unsubMesh();
    };
  }, []);

  const pendingRequests = requests.filter((r) => r.status === "pending" || r.status === "in_pull");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleFulfillRequest = (id: string, toolName?: string, quantity?: number) => {
    MeshStore.fulfillItemRequest(id);
    const targetName = toolName || requests.find((r) => r.id === id)?.itemName || "";
    const qty = quantity || 1;
    if (targetName) {
      const matched = InventoryStore.decrementToolStock(targetName, qty);
      showToast(
        matched
          ? `Issued ${qty}x ${targetName} and decremented Tool Crib stock.`
          : `Requisition fulfilled for ${targetName} (non-catalog item).`
      );
    }
  };

  const handleIssueToMachine = (tool: ToolItem) => {
    if (tool.qtyInStock <= 0) return;
    InventoryStore.decrementToolStock(tool.toolCode, 1);
    showToast(`Issued 1x ${tool.toolCode} (${tool.name}) to shopfloor.`);
  };

  const handleIndexInsert = (toolId: string) => {
    InventoryStore.indexInsert(toolId);
  };

  const handleRegisterTool = (e: React.FormEvent) => {
    e.preventDefault();
    InventoryStore.addToolItem({
      toolCode: newToolCode,
      name: newToolName,
      category: newToolCategory,
      spec: newToolSpec,
      qtyInStock: newStockQty,
      qtyInUse: 0,
      parLevel: 4,
      cabinetLocation: newCabinetLoc,
      lifeCycleUsageHours: 0,
      maxLifeHours: 120,
    });
    setIsRegisterOpen(false);
  };

  const filteredTools = tools.filter((tool) => {
    const matchesCategory = categoryFilter === "all" || tool.category === categoryFilter;
    const matchesSearch =
      tool.toolCode.toLowerCase().includes(search.toLowerCase()) ||
      tool.name.toLowerCase().includes(search.toLowerCase()) ||
      tool.spec.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const cuttingTools = tools.filter((t) => t.category === "end_mill" || t.category === "thread_whirling_insert");
  const totalInStock = cuttingTools.reduce((sum, t) => sum + t.qtyInStock, 0);
  const totalInUse = tools.reduce((sum, t) => sum + t.qtyInUse, 0);
  const edmUnits = tools
    .filter((t) => t.category === "edm_wire_spool" || t.category === "sinker_electrode")
    .reduce((sum, t) => sum + t.qtyInStock, 0);
  const calibratedCount = tools.filter((t) => Boolean(t.calibrationDue)).length;
  const lifeTracked = tools.filter((t) => t.maxLifeHours && t.lifeCycleUsageHours !== undefined);
  const avgLifePercent =
    lifeTracked.length > 0
      ? Math.round(
          lifeTracked.reduce((sum, t) => sum + ((t.lifeCycleUsageHours || 0) / (t.maxLifeHours || 1)) * 100, 0) /
            lifeTracked.length
        )
      : 0;

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {toastMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between animate-in fade-in">
            <span className="font-semibold">{toastMessage}</span>
            <button type="button" onClick={() => setToastMessage(null)} className="text-muted-foreground hover:text-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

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
            <Button size="sm" onClick={() => setIsRegisterOpen(true)} className="gap-1.5 text-xs active:scale-[0.97]">
              <Plus className="h-3.5 w-3.5" /> Register New Tool / Gauge
            </Button>
          </div>
        </div>

        {/* Status Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Active Cutting Tools</CardDescription>
              <CardTitle className="text-xl font-bold">{totalInStock} In Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">{totalInUse} Currently Loaded in Machines</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">EDM Wire & Electrodes</CardDescription>
              <CardTitle className="text-xl font-bold">{edmUnits} Units</CardTitle>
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
              <CardTitle className="text-xl font-bold text-emerald-600">{calibratedCount} Valid</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Calibrated instruments tracked</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs flex items-center justify-between">
                <span>Tool Life Cycle Monitor</span>
                <Hourglass className="h-3.5 w-3.5 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-xl font-bold">{avgLifePercent}% Avg Life</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Auto-warning at 85% life limit</p>
            </CardContent>
          </Card>
        </div>

        {/* Live Requisitions & Shopfloor Demand Feed */}
        <ToolRequisitionsCard requests={requests} onFulfill={handleFulfillRequest} />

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
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold">{tool.qtyInStock}</span> in crib /{" "}
                          <span className="text-primary font-medium">{tool.qtyInUse} active</span>
                        </div>
                        {tool.qtyInStock <= tool.parLevel && (
                          <Badge variant="destructive" className="text-[9px] mt-0.5">
                            Below Par ({tool.parLevel})
                          </Badge>
                        )}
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
                              <span className={lifePercent > 80 ? "text-destructive font-bold" : "text-muted-foreground"}>
                                {lifePercent}%
                              </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  lifePercent > 80 ? "bg-destructive" : lifePercent > 60 ? "bg-amber-500" : "bg-primary"
                                }`}
                                style={{ width: `${lifePercent}%` }}
                              />
                            </div>
                            {lifePercent > 80 && (
                              <span className="text-[9px] text-destructive font-bold block">
                                Flank Wear Alert
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-[10px]">Standard Wear</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {tool.cabinetLocation}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {lifePercent !== null && lifePercent >= 80 ? (
                            <Button
                              variant="default"
                              size="xs"
                              onClick={() => handleIndexInsert(tool.id)}
                              className="gap-1 text-[11px] bg-amber-600 hover:bg-amber-700 text-white font-semibold active:scale-[0.97]"
                              title="Index insert to fresh cutting edge"
                            >
                              <RotateCcw className="h-3 w-3" /> Index Insert
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="xs"
                              disabled={tool.qtyInStock <= 0}
                              onClick={() => handleIssueToMachine(tool)}
                              className="gap-1 text-[11px] active:scale-[0.97]"
                            >
                              Issue to Machine
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Register Tool Modal */}
      {isRegisterOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 text-primary">
                <Wrench className="h-5 w-5" />
                <h3 className="font-bold text-base text-foreground">Register New Tool or Gauge</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRegisterOpen(false)}
                className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterTool} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Tool Code</label>
                  <Input
                    value={newToolCode}
                    onChange={(e) => setNewToolCode(e.target.value)}
                    required
                    className="h-8 font-mono text-xs uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Category</label>
                  <select
                    value={newToolCategory}
                    onChange={(e) => setNewToolCategory(e.target.value as any)}
                    className="w-full h-8 bg-muted text-xs rounded-md px-2 border border-border outline-none font-medium text-foreground"
                  >
                    <option value="end_mill">Micro End Mill</option>
                    <option value="thread_whirling_insert">Thread Whirling Insert</option>
                    <option value="edm_wire_spool">EDM Wire Spool</option>
                    <option value="sinker_electrode">Sinker Electrode</option>
                    <option value="measuring_gauge">Measuring Gauge</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Tool Description & Name</label>
                <Input
                  value={newToolName}
                  onChange={(e) => setNewToolName(e.target.value)}
                  required
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Geometry Specification</label>
                <Input
                  value={newToolSpec}
                  onChange={(e) => setNewToolSpec(e.target.value)}
                  required
                  className="h-8 font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Initial Stock Qty</label>
                  <Input
                    type="number"
                    min="1"
                    value={newStockQty}
                    onChange={(e) => setNewStockQty(parseInt(e.target.value) || 1)}
                    required
                    className="h-8 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Cabinet Location</label>
                  <Input
                    value={newCabinetLoc}
                    onChange={(e) => setNewCabinetLoc(e.target.value)}
                    required
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsRegisterOpen(false)} className="text-xs">
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="gap-1.5 text-xs font-semibold active:scale-[0.97]">
                  <Check className="h-3.5 w-3.5" /> Save to Tool Crib
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MeshShell>
  );
}
