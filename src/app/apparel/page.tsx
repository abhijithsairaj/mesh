"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  initialTechPacks,
  initialCMTStages,
  initialCostingEntries,
  initialCreatorRequests,
  initialSampleRequests,
} from "@/lib/terminal-mock-data";
import { TechPack, CMTStage, CostingEntry, CreatorRequest, SampleRequest } from "@/types/mesh-terminal";
import { SyncEngine } from "@/lib/sync-engine";
import { ApparelTechpackCards } from "@/components/apparel/apparel-techpack-cards";
import {
  ApparelCMTTable,
  ApparelCostingTable,
  ApparelSamplesTable,
  ApparelCreatorsTable,
} from "@/components/apparel/apparel-cmt-costing-tables";
import {
  Shirt,
  Scissors,
  Layers,
  Sparkles,
  DollarSign,
  TrendingUp,
  FileSpreadsheet,
} from "lucide-react";

export default function ApparelPodPage() {
  const [techPacks] = useState<TechPack[]>(initialTechPacks);
  const [cmtStages, setCmtStages] = useState<CMTStage[]>(initialCMTStages);
  const [costing] = useState<CostingEntry[]>(initialCostingEntries);
  const [creatorRequests] = useState<CreatorRequest[]>(initialCreatorRequests);
  const [samples, setSamples] = useState<SampleRequest[]>(initialSampleRequests);

  const [activeTab, setActiveTab] = useState<"techpacks" | "cmt" | "costing" | "creators" | "samples">("techpacks");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  const handleUpdateSample = async (sampleId: string, status: "approved" | "rejected") => {
    const updated = samples.map((s) => (s.id === sampleId ? { ...s, status } : s));
    setSamples(updated);
    setToastMessage(`Sample gate marked ${status}.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalTargetUnits = cmtStages.reduce((sum, s) => sum + s.targetUnits, 0);
  const totalCompletedUnits = cmtStages.reduce((sum, s) => sum + s.completedUnits, 0);
  const totalScrapUnits = cmtStages.reduce((sum, s) => sum + s.scrapUnits, 0);
  const averageMargin = Math.round(
    costing.reduce((sum, c) => sum + c.marginPercent, 0) / costing.length
  );

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto pb-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shirt className="h-5 w-5 text-violet-600" />
              <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                Apparel & Technical Garments Pod
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Graded size-run tech packs, Cut-Make-Trim (CMT) pipeline, automated BOM margin sheets, and sample gates.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-mono bg-muted/40">
              Season: FW2026 Active
            </Badge>
            <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-semibold">
              CMT Line Balanced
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

        {/* Top Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Active Tech Packs</span>
                <Layers className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
                {techPacks.length} Styles
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground">Oversized Hoodies & Tech Cargo</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>CMT Yield Velocity</span>
                <Scissors className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-emerald-600 pt-0.5 tracking-tight">
                {Math.round((totalCompletedUnits / totalTargetUnits) * 100)}%
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-emerald-600 font-medium">
                {totalCompletedUnits} / {totalTargetUnits} pcs sewn ({totalScrapUnits} scrap)
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Average Gross Margin</span>
                <TrendingUp className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-blue-600 pt-0.5 tracking-tight">
                {averageMargin}%
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground">Wholesale to D2C margin spread</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Sample Approval Gates</span>
                <FileSpreadsheet className="h-4 w-4 text-purple-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-purple-600 pt-0.5 tracking-tight">
                {samples.filter((s) => s.status === "approved").length} / {samples.length} Approved
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground">Fit & Pre-Production gates passed</p>
            </CardContent>
          </Card>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-border/80 space-x-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("techpacks")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "techpacks" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Tech Packs & Grading ({techPacks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("cmt")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "cmt" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            CMT Pipeline ({cmtStages.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("costing")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "costing" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            BOM Costing Sheets ({costing.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("samples")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "samples" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Sample Approvals ({samples.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("creators")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === "creators" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Creator Portal ({creatorRequests.length})
          </button>
        </div>

        {/* Active Tab View */}
        {activeTab === "techpacks" ? (
          <ApparelTechpackCards techPacks={techPacks} />
        ) : activeTab === "cmt" ? (
          <ApparelCMTTable cmtStages={cmtStages} onAdvanceCMT={handleAdvanceCMT} />
        ) : activeTab === "costing" ? (
          <ApparelCostingTable costing={costing} />
        ) : activeTab === "samples" ? (
          <ApparelSamplesTable samples={samples} onUpdateSample={handleUpdateSample} />
        ) : (
          <ApparelCreatorsTable creatorRequests={creatorRequests} />
        )}
      </div>
    </MeshShell>
  );
}
