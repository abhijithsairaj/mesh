"use client";

import { useState } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialRuncards } from "@/lib/mock-data";
import { Runcard, RuncardStage } from "@/types/mesh";
import {
  Box,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
} from "lucide-react";

const allStages: { key: RuncardStage; label: string; href: string }[] = [
  { key: "design_review", label: "Design", href: "/engineering/design" },
  { key: "cam_programming", label: "CAM", href: "/engineering/cam" },
  { key: "store_issuance", label: "Store", href: "/store/raw-materials" },
  { key: "machining_production", label: "Machine", href: "/production" },
  { key: "deburring", label: "Deburr", href: "/operations/deburring" },
  { key: "cleaning_passivation", label: "Clean", href: "/operations/cleaning" },
  { key: "laser_marking", label: "Laser", href: "/operations/laser-marking" },
  { key: "final_qc", label: "QC", href: "/quality/qc" },
  { key: "qa_dhr_release", label: "QA DHR", href: "/quality/qa" },
  { key: "cleanroom_packing", label: "Pack", href: "/packaging" },
  { key: "dispatch_delivery", label: "Dispatch", href: "/dispatch" },
];

export default function WorkOrdersHubPage() {
  const [runcards] = useState<Runcard[]>(initialRuncards);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Box className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Work Orders & Digital Runcards Hub
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live progression of Patient-Specific Implants (PSI) and Standard Catalog Batches through the factory line.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Create Work Order
            </Button>
          </div>
        </div>

        {/* Runcards List */}
        <div className="space-y-4">
          {runcards.map((rc) => {
            const currentStageIndex = allStages.findIndex((s) => s.key === rc.currentStage);

            return (
              <Card key={rc.id} className="border-border hover:border-primary/40 transition-[border-color] duration-150 ease-out">
                <CardHeader className="pb-3 border-b border-border bg-muted/10">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-black bg-primary/10 text-primary px-2 py-0.5 rounded">
                        {rc.id}
                      </span>
                      <span className="text-xs font-mono font-semibold text-muted-foreground">
                        {rc.workOrderNumber}
                      </span>
                      {rc.surgeOrderId && (
                        <Badge variant="outline" className="text-[10px]">
                          Surge: {rc.surgeOrderId}
                        </Badge>
                      )}
                      <Badge
                        variant={
                          rc.priority === "emergency"
                            ? "destructive"
                            : rc.priority === "high"
                            ? "warning"
                            : "secondary"
                        }
                        className="text-[10px] uppercase font-bold"
                      >
                        {rc.priority}
                      </Badge>
                    </div>

                    <div className="text-xs text-muted-foreground flex items-center gap-4">
                      <span>Target: <strong className="text-foreground">{rc.targetCompletionDate}</strong></span>
                      <span>Lot: <strong className="font-mono text-foreground">{rc.materialLotNumber}</strong></span>
                      <span>Qty: <strong className="text-foreground">{rc.completedQty} / {rc.batchQty} pcs</strong></span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <CardTitle className="text-base font-bold text-foreground">
                      {rc.productName}
                    </CardTitle>
                    {rc.patientInitials && (
                      <CardDescription className="text-xs">
                        Patient: <strong>{rc.patientInitials}</strong> | Hospital: <strong>{rc.hospitalName}</strong>
                      </CardDescription>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="pt-4 space-y-4">
                  {/* Visual Stage Progress Rail */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-muted-foreground text-[11px] uppercase">
                        Physical Factory Progression
                      </span>
                      <span className="font-semibold text-primary capitalize">
                        Current: {rc.currentStage.replace(/_/g, " ")}
                      </span>
                    </div>

                    <div className="grid grid-cols-11 gap-1">
                      {allStages.map((stage, idx) => {
                        const isPast = idx < currentStageIndex;
                        const isCurrent = idx === currentStageIndex;
                        return (
                          <Link
                            key={stage.key}
                            href={stage.href}
                            className={`p-1.5 rounded text-center transition-[background-color,color,transform] duration-100 ease-out ${
                              isCurrent
                                ? "bg-primary text-primary-foreground font-bold shadow-xs scale-105"
                                : isPast
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium"
                                : "bg-muted/40 text-muted-foreground hover:bg-muted"
                            }`}
                          >
                            <div className="text-[10px] truncate">{stage.label}</div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions & Station Link */}
                  <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                    <div className="text-muted-foreground">
                      {rc.ncrCount > 0 ? (
                        <span className="text-amber-600 font-semibold flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5" /> {rc.ncrCount} Non-Conformance Logged
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> No Defects Flagged
                        </span>
                      )}
                    </div>

                    <Link href={`/${allStages[Math.max(0, currentStageIndex)]?.href || "production"}`}>
                      <Button size="xs" className="gap-1 text-xs">
                        Go to Current Station ({allStages[Math.max(0, currentStageIndex)]?.label}) <ArrowRight className="h-3 w-3" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </MeshShell>
  );
}
