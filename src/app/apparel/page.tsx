"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  initialTechPacks,
  initialCMTStages,
  initialCostingEntries,
  initialCreatorRequests,
  initialSampleRequests,
} from "@/lib/terminal-mock-data";
import { TechPack, CMTStage, CostingEntry, CreatorRequest, SampleRequest } from "@/types/mesh-terminal";
import { SyncEngine } from "@/lib/sync-engine";
import {
  Shirt,
  Scissors,
  Layers,
  Sparkles,
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ArrowRight,
  Plus,
} from "lucide-react";

export default function ApparelPodPage() {
  const [techPacks, setTechPacks] = useState<TechPack[]>(initialTechPacks);
  const [cmtStages, setCmtStages] = useState<CMTStage[]>(initialCMTStages);
  const [costing, setCosting] = useState<CostingEntry[]>(initialCostingEntries);
  const [creatorRequests, setCreatorRequests] = useState<CreatorRequest[]>(initialCreatorRequests);
  const [samples, setSamples] = useState<SampleRequest[]>(initialSampleRequests);

  const [activeTab, setActiveTab] = useState<"techpacks" | "cmt" | "costing" | "creators" | "samples">("techpacks");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Advance CMT stage
  const handleAdvanceCMT = async (stageId: string) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const updated = cmtStages.map((s) => {
      if (s.id === stageId) {
        return {
          ...s,
          completedUnits: s.targetUnits - s.scrapUnits,
          status: "completed" as const,
          completedAt: nowStr,
        };
      }
      return s;
    });
    setCmtStages(updated);

    const res = await SyncEngine.enqueueOrPush("cmt_stages", "update", { id: stageId, status: "completed" });
    setToastMessage(`CMT Stage marked completed. (${res.message})`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Sample status transition
  const handleUpdateSample = async (sampleId: string, status: "in_progress" | "approved" | "rejected") => {
    const updated = samples.map((s) => (s.id === sampleId ? { ...s, status } : s));
    setSamples(updated);

    await SyncEngine.enqueueOrPush("sample_requests", "update", { id: sampleId, status });
    setToastMessage(`Sample status updated to ${status.toUpperCase()}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalActiveGarments = cmtStages.reduce((sum, s) => sum + s.targetUnits, 0);

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shirt className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Apparel & Technical Garments Pod
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Tech pack engineering, Cut-Make-Trim (CMT) pipeline, automated BOM costing sheets, and garment sample verification.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1 font-mono text-xs bg-muted/30">
              Active Styles: {techPacks.length}
            </Badge>
          </div>
        </div>

        {/* Sync Toast Feedback */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 text-xs font-medium text-foreground flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-[11px] font-bold opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        {/* High-Level Apparel Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Active CMT Units</span>
                <Scissors className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {totalActiveGarments} pcs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Cleanroom jackets & surgical scrubs</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Average Garment Margin</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                45.0%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">BOM wholesale multiplier: 1.8x</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Sample Pipeline</span>
                <Layers className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-blue-600 pt-1">
                {samples.length} Samples
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Proto, fit, and pre-production checks</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Creator Submissions</span>
                <Sparkles className="h-4 w-4 text-purple-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-purple-600 pt-1">
                {creatorRequests.length} Concepts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">1 concept undergoing autoclave validation</p>
            </CardContent>
          </Card>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-border/80 space-x-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("techpacks")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors duration-100 ease-out ${
              activeTab === "techpacks"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Tech Packs ({techPacks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("cmt")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors duration-100 ease-out ${
              activeTab === "cmt"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            CMT Production Pipeline ({cmtStages.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("costing")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors duration-100 ease-out ${
              activeTab === "costing"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            BOM Costing Sheets ({costing.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("samples")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors duration-100 ease-out ${
              activeTab === "samples"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Sample Approvals ({samples.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("creators")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors duration-100 ease-out ${
              activeTab === "creators"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Creator Portal ({creatorRequests.length})
          </button>
        </div>

        {/* Tab 1: Tech Packs */}
        {activeTab === "techpacks" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {techPacks.map((tp) => (
              <Card key={tp.id} className="bg-card/90 border-border/80 shadow-xs flex flex-col justify-between">
                <CardHeader className="pb-3 border-b border-border/60">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-[11px] font-mono text-primary font-bold">
                        {tp.styleId} • {tp.revision}
                      </div>
                      <CardTitle className="text-base font-extrabold text-foreground mt-0.5">
                        {tp.name}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Season: {tp.season} • Updated {tp.updatedAt}
                      </CardDescription>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        tp.status === "approved"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                          : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                      }`}
                    >
                      {tp.status.replace("_", " ").toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4 flex-1">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block mb-1">
                      Fabric & Specification
                    </span>
                    <div className="p-2.5 rounded-lg bg-muted/30 border border-border/70 text-xs space-y-1">
                      <div className="font-semibold text-foreground">{tp.fabricDetails.primaryFabric}</div>
                      <div className="text-muted-foreground text-[11px]">
                        Weight: {tp.fabricDetails.gsm} GSM • Composition: {tp.fabricDetails.composition}
                      </div>
                      <div className="text-muted-foreground text-[11px]">
                        Colorway: {tp.fabricDetails.colorway}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider block mb-1">
                      Size-Run Grading Matrix (cm)
                    </span>
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      {tp.sizeRunSpec.map((sz) => (
                        <div key={sz.size} className="p-2 rounded-lg bg-card border border-border/70">
                          <div className="font-bold text-primary">{sz.size}</div>
                          <div className="text-[10px] text-muted-foreground">Chest: {sz.chestCm}</div>
                          <div className="text-[10px] text-muted-foreground">Len: {sz.lengthCm}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Tab 2: CMT Stages */}
        {activeTab === "cmt" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Cut-Make-Trim (CMT) Production Pipeline</CardTitle>
              <CardDescription className="text-xs">
                Line operations tracking from fabric spread & cutting to sewing assembly and final trimming.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Style / Lot</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead className="text-right">Target</TableHead>
                    <TableHead className="text-right">Completed</TableHead>
                    <TableHead className="text-right">Scrap</TableHead>
                    <TableHead>Operator</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cmtStages.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <div className="font-bold text-xs text-foreground">{s.techPackStyleId}</div>
                        <div className="text-[10px] font-mono text-muted-foreground">{s.batchLot}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs font-mono capitalize bg-muted/30">
                          {s.stage}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">{s.targetUnits} pcs</TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                        {s.completedUnits} pcs
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-rose-600">
                        {s.scrapUnits} pcs
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{s.operatorName}</TableCell>
                      <TableCell>
                        {s.status === "completed" && (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                            Completed
                          </Badge>
                        )}
                        {s.status === "in_progress" && (
                          <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-xs">
                            In Progress
                          </Badge>
                        )}
                        {s.status === "queued" && (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            Queued
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {s.status !== "completed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAdvanceCMT(s.id)}
                            className="text-xs gap-1"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Mark Complete
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 3: Costing BOM */}
        {activeTab === "costing" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Garment Bill of Materials (BOM) & Margin Calculator</CardTitle>
              <CardDescription className="text-xs">
                Detailed breakdowns of raw fabric, trim components, CMT direct labor, and overhead markups.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sheet ID</TableHead>
                    <TableHead>Garment Style</TableHead>
                    <TableHead className="text-right">Material (₹)</TableHead>
                    <TableHead className="text-right">Labor (₹)</TableHead>
                    <TableHead className="text-right">Overhead (₹)</TableHead>
                    <TableHead className="text-right">Total Cost (₹)</TableHead>
                    <TableHead className="text-right">Wholesale (₹)</TableHead>
                    <TableHead className="text-right">Retail (₹)</TableHead>
                    <TableHead className="text-right">Margin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costing.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs font-bold text-foreground">{c.sheetId}</TableCell>
                      <TableCell>
                        <div className="font-semibold text-xs text-foreground">{c.styleName}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{c.styleId}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        ₹{c.materialCost}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        ₹{c.laborCost}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        ₹{c.overheadCost}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                        ₹{c.subtotal}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-blue-600">
                        ₹{c.wholesalePrice}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-extrabold text-emerald-600">
                        ₹{c.retailPrice}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-emerald-600">
                        {c.marginPercent}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 4: Samples */}
        {activeTab === "samples" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Sample Workflow (Proto, Fit, Pre-Prod, TOP)</CardTitle>
              <CardDescription className="text-xs">
                Garment prototyping review gates with 14-day turnaround tracking.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Style ID</TableHead>
                    <TableHead>Sample Gate</TableHead>
                    <TableHead>Requested Date</TableHead>
                    <TableHead>Due Date (+14d)</TableHead>
                    <TableHead>Evaluator Notes</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {samples.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-mono text-xs font-bold text-foreground">{s.styleId}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs uppercase font-mono bg-muted/40">
                          {s.sampleType} Sample
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{s.requestedDate}</TableCell>
                      <TableCell className="font-mono text-xs font-semibold text-foreground">{s.dueDate}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{s.evaluatorNotes || "---"}</TableCell>
                      <TableCell>
                        {s.status === "approved" && (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs">
                            Approved
                          </Badge>
                        )}
                        {s.status === "in_progress" && (
                          <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-xs">
                            In Testing
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {s.status !== "approved" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateSample(s.id, "approved")}
                            className="text-xs gap-1"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Approve Sample
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 5: Creator Portal */}
        {activeTab === "creators" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Creator Design Portal Submissions</CardTitle>
              <CardDescription className="text-xs">
                Submissions from external industrial textile designers and medical wear labs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Creator / Handle</TableHead>
                    <TableHead>Concept Title</TableHead>
                    <TableHead>Target Collection</TableHead>
                    <TableHead>Submitted Date</TableHead>
                    <TableHead>Technical Feedback</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {creatorRequests.map((cr) => (
                    <TableRow key={cr.id}>
                      <TableCell>
                        <div className="font-bold text-xs text-foreground">{cr.creatorName}</div>
                        <div className="text-[10px] text-primary font-mono">{cr.handle}</div>
                      </TableCell>
                      <TableCell className="font-semibold text-xs text-foreground">{cr.conceptTitle}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{cr.targetCollection}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{cr.submissionDate}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{cr.feedback || "---"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30 text-xs">
                          {cr.status.replace("_", " ").toUpperCase()}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </MeshShell>
  );
}
