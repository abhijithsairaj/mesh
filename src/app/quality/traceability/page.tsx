"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildTraceabilityIndex,
  exportRecallDossierCsv,
  TraceabilityGenealogy,
} from "@/lib/traceability-engine";
import { MeshStore } from "@/lib/mesh-store";
import { InventoryStore } from "@/lib/inventory-store";
import { OperationsStore } from "@/lib/operations-store";
import { LogisticsStore } from "@/lib/logistics-store";
import {
  GitBranch,
  Search,
  Download,
  Package,
  Layers,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Truck,
} from "lucide-react";

export default function LotTraceabilityPage() {
  const [query, setQuery] = useState("");
  const [records, setRecords] = useState<TraceabilityGenealogy[]>([]);

  const refresh = (q = query) => {
    setRecords(buildTraceabilityIndex(q));
  };

  useEffect(() => {
    refresh("");
    const u1 = MeshStore.subscribe(() => refresh());
    const u2 = InventoryStore.subscribe(() => refresh());
    const u3 = OperationsStore.subscribe(() => refresh());
    const u4 = LogisticsStore.subscribe(() => refresh());
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const handleSearch = (val: string) => {
    setQuery(val);
    refresh(val);
  };

  const handleExportCsv = () => {
    const csv = exportRecallDossierCsv(records);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mesh-recall-traceability-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-[1600px] mx-auto pb-8 text-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <GitBranch className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Lot &amp; UDI Recall Traceability Tree
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Forward &amp; backward ISO 13485 genealogy: Raw Material Heat Lot → Runcard → QC/NCR → Passivation → UDI → Hospital Dispatch.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={handleExportCsv} className="h-8 gap-1.5 text-xs active:scale-[0.97]">
            <Download className="h-3.5 w-3.5" /> Export Recall Dossier (CSV)
          </Button>
        </div>

        <div className="flex items-center gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by Lot # (LOT-TI-26-881), Runcard (RC-2026-001), UDI, MTC, or Hospital..."
              className="pl-8 h-9 text-xs"
            />
          </div>
          {query && (
            <Button variant="ghost" size="sm" onClick={() => handleSearch("")} className="h-9 text-xs">
              Clear
            </Button>
          )}
        </div>

        <div className="space-y-4">
          {records.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground">
              No genealogy records matched &ldquo;{query}&rdquo;.
            </Card>
          ) : (
            records.map((rec) => (
              <Card key={rec.runcardId} className="bg-card/85 border-border/80 shadow-xs">
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge className="font-mono text-[11px]">{rec.runcardId}</Badge>
                      <CardTitle className="text-sm font-bold">{rec.productName}</CardTitle>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {rec.productCode}
                      </Badge>
                    </div>
                    <Badge variant="outline" className="text-[10px] uppercase font-mono">
                      Stage: {rec.currentStage.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <CardDescription className="text-[11px]">
                    WO: {rec.workOrderNumber} | Batch Qty: {rec.batchQty} pcs
                    {rec.clinicalCaseNumber ? ` | Clinical Case: ${rec.clinicalCaseNumber}` : ""}
                  </CardDescription>
                </CardHeader>

                <CardContent className="px-4 pb-4">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 items-stretch">
                    {/* 1. Raw Material Lot */}
                    <div className="p-3 rounded-xl bg-muted/40 border border-border/70 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <Package className="h-3.5 w-3.5 text-primary" />
                        <span>1. Raw Material Lot</span>
                      </div>
                      <div className="font-mono text-[11px] text-primary font-semibold">{rec.materialLotNumber}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {rec.materialGrade || "Grade Verified"} {rec.mtcNumber ? `• MTC ${rec.mtcNumber}` : ""}
                      </div>
                    </div>

                    {/* 2. Machining & Finishing */}
                    <div className="p-3 rounded-xl bg-muted/40 border border-border/70 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <Layers className="h-3.5 w-3.5 text-indigo-500" />
                        <span>2. Processing</span>
                      </div>
                      <div className="text-[11px] text-foreground">
                        {rec.cleaningBatches.length > 0 ? rec.cleaningBatches.join(", ") : "Standard Route"}
                      </div>
                      <div className="text-[11px] text-muted-foreground">WO {rec.workOrderNumber}</div>
                    </div>

                    {/* 3. QC & NCRs */}
                    <div className="p-3 rounded-xl bg-muted/40 border border-border/70 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        {rec.ncrNumbers.length > 0 ? (
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        )}
                        <span>3. QC &amp; NCRs</span>
                      </div>
                      <div className="text-[11px] text-foreground">
                        {rec.inspectionCount} FAI/In-Process ({rec.failedInspections} fail)
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {rec.ncrNumbers.length > 0 ? rec.ncrNumbers.join(", ") : "Zero NCRs"}
                      </div>
                    </div>

                    {/* 4. UDI Marking */}
                    <div className="p-3 rounded-xl bg-muted/40 border border-border/70 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <QrCode className="h-3.5 w-3.5 text-cyan-500" />
                        <span>4. Laser UDI</span>
                      </div>
                      <div className="font-mono text-[10px] break-all text-foreground">
                        {rec.laserUdiCode || "Pending Laser UDI"}
                      </div>
                    </div>

                    {/* 5. Hospital & Dispatch */}
                    <div className="p-3 rounded-xl bg-muted/40 border border-border/70 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <Truck className="h-3.5 w-3.5 text-emerald-600" />
                        <span>5. Dispatch / Hospital</span>
                      </div>
                      <div className="text-[11px] font-medium text-foreground">
                        {rec.hospitalName || "In Facility / WIP"}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono">
                        {rec.dispatchTracking ? `${rec.dispatchTracking} (${rec.dispatchStatus})` : "Not Dispatched"}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </MeshShell>
  );
}
