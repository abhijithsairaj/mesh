"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { MachinePanelStore } from "@/lib/machine-panel-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Machine, Runcard, RuncardStage, NCRRecord } from "@/types/mesh";
import {
  Box,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  ChevronRight,
  X,
  Lock,
  ShieldAlert,
} from "lucide-react";

const allStages: { key: RuncardStage; label: string; href: string }[] = [
  { key: "design_review", label: "Design", href: "/engineering/design" },
  { key: "cam_programming", label: "CAM", href: "/engineering/cam" },
  { key: "store_issuance", label: "Store", href: "/store/raw-materials" },
  { key: "machining_production", label: "Machine", href: "/production" },
  { key: "deburring", label: "Deburr", href: "/operations/deburring" },
  { key: "cleaning_passivation", label: "Clean", href: "/operations/cleaning" },
  { key: "buffing_finishing", label: "Buff", href: "/operations/buffing" },
  { key: "laser_marking", label: "Laser", href: "/operations/laser-marking" },
  { key: "in_process_qc", label: "QC", href: "/quality/qc" },
  { key: "qa_edhr_release", label: "QA DHR", href: "/quality/qa" },
  { key: "cleanroom_packing", label: "Pack", href: "/packaging" },
  { key: "dispatch_delivery", label: "Dispatch", href: "/dispatch" },
];

export default function WorkOrdersHubPage() {
  const [runcards, setRuncards] = useState<Runcard[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [ncrs, setNcrs] = useState<NCRRecord[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Work Order Form State
  const [productName, setProductName] = useState("Custom PEEK Cranial Flap");
  const [batchQty, setBatchQty] = useState(1);
  const [targetMachineId, setTargetMachineId] = useState("m-05");
  const [cycleTimeMinutes, setCycleTimeMinutes] = useState(12);
  const [materialLot, setMaterialLot] = useState("LOT-PEEK-2026-041");
  const [priority, setPriority] = useState<Runcard["priority"]>("high");
  const [patientInitials, setPatientInitials] = useState("K.V.");
  const [hospitalName, setHospitalName] = useState("Apollo Hospitals Chennai");

  useEffect(() => {
    setRuncards(MeshStore.getState().runcards);
    setMachines(MeshStore.getMachines());
    setNcrs(MeshStore.getNcrs());
    const unsub = MeshStore.subscribe(() => {
      setRuncards(MeshStore.getState().runcards);
      setMachines(MeshStore.getMachines());
      setNcrs(MeshStore.getNcrs());
    });
    return unsub;
  }, []);

  const handleAdvanceStage = (runcardId: string) => {
    const state = MeshStore.getState();
    const openNcrs = state.ncrs.filter((n) => n.runcardId === runcardId && !n.resolvedAt);
    if (openNcrs.length > 0) {
      setToastMessage(`Stage advance blocked by ISO 13485 Quality Interlock: Open non-conformance ${openNcrs[0].ncrNumber} is currently under quarantine.`);
      setTimeout(() => setToastMessage(null), 5000);
      return;
    }

    const currentRc = state.runcards.find((r) => r.id === runcardId);
    if (!currentRc) return;
    const curIdx = allStages.findIndex((s) => s.key === currentRc.currentStage);
    if (curIdx >= 0 && curIdx < allStages.length - 1) {
      const nextStage = allStages[curIdx + 1].key;
      MeshStore.advanceRuncardStage(runcardId, nextStage);
    }
  };

  const handleCreateWorkOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const state = MeshStore.getState();
    const newId = `RC-2026-${String(state.runcards.length + 1).padStart(3, "0")}`;
    const newWoNum = `WO-2026-90${state.runcards.length + 1}`;

    const newRuncard: Runcard = {
      id: newId,
      workOrderNumber: newWoNum,
      orderType: "PSI_CUSTOM",
      productName,
      productCode: "IMP-PSI-099",
      materialLotId: "lot-peek-041",
      materialLotNumber: materialLot,
      batchQty,
      completedQty: 0,
      scrapQty: 0,
      currentStage: "design_review",
      priority,
      targetCompletionDate: new Date(Date.now() + 7 * 86400000).toISOString().substring(0, 10),
      patientInitials,
      hospitalName,
      steps: [],
      ncrCount: 0,
      createdAt: new Date().toISOString().substring(0, 10),
    };

    MeshStore.createRuncard(newRuncard);

    // Sync queued Run Card to MachinePanelStore
    MachinePanelStore.addRunCard({
      runCardNo: newId,
      productName,
      partNumber: "IMP-PSI-099",
      machineId: targetMachineId || "m-05",
      cycleTimeMinutes: cycleTimeMinutes > 0 ? cycleTimeMinutes : 12,
      runCardQty: batchQty,
      previousShiftCompletedQty: 0,
      confirmedQty: 0,
      balanceQty: batchQty,
      status: "queued",
    });

    setToastMessage(`Work Order ${newWoNum} (${newId}) created and queued in Design Review & Machine Panel.`);
    setTimeout(() => setToastMessage(null), 4000);
    setIsModalOpen(false);
  };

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
            <Button size="sm" onClick={() => setIsModalOpen(true)} className="gap-1.5 text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" /> Create Work Order
            </Button>
          </div>
        </div>

        {/* Interlock Alert Toast */}
        {toastMessage && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-800 dark:text-amber-200 flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-xs font-bold opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        {/* Runcards List */}
        <div className="space-y-4">
          {runcards.map((rc) => {
            const currentStageIndex = allStages.findIndex((s) => s.key === rc.currentStage);
            const canAdvance = currentStageIndex < allStages.length - 1;
            const openNcrs = ncrs.filter((n) => n.runcardId === rc.id && !n.resolvedAt);
            const isInterlocked = openNcrs.length > 0;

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
                  {/* Quality Interlock Gate Warning (ISO 13485 Cl 8.3) */}
                  {isInterlocked && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div>
                          <span className="font-bold">Quality Interlock Active (ISO 13485 Cl 8.3):</span>{" "}
                          <span>
                            Runcard has {openNcrs.length} active quarantine defect ({openNcrs.map((n) => n.ncrNumber).join(", ")}). Advancement locked until MRB sign-off.
                          </span>
                        </div>
                      </div>
                      <Link href="/quality/ncr" className="shrink-0">
                        <Button size="xs" variant="outline" className="border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 text-[11px] h-6 px-2">
                          Resolve in MRB
                        </Button>
                      </Link>
                    </div>
                  )}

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

                    <div className="grid grid-cols-11 gap-1 p-1 rounded-xl bg-muted/30 border border-border/40">
                      {allStages.map((stage, idx) => {
                        const isPast = idx < currentStageIndex;
                        const isCurrent = idx === currentStageIndex;
                        return (
                          <Link
                            key={stage.key}
                            href={stage.href}
                            className={`p-1.5 rounded-lg text-center transition-[background-color,color,transform] duration-100 ease-out active:scale-[0.96] ${
                              isCurrent
                                ? "bg-primary text-primary-foreground font-bold shadow-xs scale-[1.02]"
                                : isPast
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium hover:bg-emerald-500/15"
                                : "text-muted-foreground hover:bg-muted/60"
                            }`}
                          >
                            <div className="text-[10px] font-medium truncate">{stage.label}</div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions & Station Link */}
                  <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                    <div className="text-muted-foreground">
                      {isInterlocked ? (
                        <span className="text-amber-600 font-semibold flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5" /> {openNcrs.length} Open NCR (Quarantine Hold)
                        </span>
                      ) : rc.ncrCount > 0 ? (
                        <span className="text-amber-600 font-semibold flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5" /> {rc.ncrCount} Non-Conformance (Resolved)
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> No Defects Flagged
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link href={allStages[Math.max(0, currentStageIndex)]?.href || "/production"}>
                        <Button
                          variant="ghost"
                          size="xs"
                          className="gap-1 text-xs text-muted-foreground hover:text-foreground active:scale-[0.97]"
                        >
                          <span>Station: {allStages[Math.max(0, currentStageIndex)]?.label}</span>
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                      {canAdvance && (
                        isInterlocked ? (
                          <Button
                            variant="outline"
                            size="xs"
                            disabled
                            className="gap-1.5 text-xs opacity-60 cursor-not-allowed border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/5 font-semibold"
                            title="Stage progression locked due to open quarantine NCR"
                          >
                            <Lock className="h-3 w-3" />
                            <span>Locked (Open NCR)</span>
                          </Button>
                        ) : (
                          <Button
                            size="xs"
                            onClick={() => handleAdvanceStage(rc.id)}
                            className="gap-1.5 text-xs font-semibold shadow-xs active:scale-[0.97]"
                          >
                            <span>Advance Stage</span>
                            <ChevronRight className="h-3 w-3" />
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Create Work Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 text-primary">
                <Box className="h-5 w-5" />
                <h3 className="font-bold text-base text-foreground">Create Digital Work Order Runcard</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWorkOrder} className="space-y-3.5 text-xs">
              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Product / Implant Description
                </label>
                <Input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Batch Quantity
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={batchQty}
                    onChange={(e) => setBatchQty(Number(e.target.value))}
                    required
                    className="text-xs h-9 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Priority Tier
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-muted/40 border border-border rounded-xl p-2.5 text-xs text-foreground outline-none"
                  >
                    <option value="routine">Routine</option>
                    <option value="high">High</option>
                    <option value="emergency">Emergency PSI</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Target Machine
                  </label>
                  <select
                    value={targetMachineId}
                    onChange={(e) => setTargetMachineId(e.target.value)}
                    className="w-full bg-muted/40 border border-border rounded-xl p-2 text-xs text-foreground outline-none font-mono"
                  >
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} ({m.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Cycle Time (min/pc)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    step="0.5"
                    value={cycleTimeMinutes}
                    onChange={(e) => setCycleTimeMinutes(Number(e.target.value) || 12)}
                    required
                    className="text-xs h-8 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Material Lot
                  </label>
                  <Input
                    value={materialLot}
                    onChange={(e) => setMaterialLot(e.target.value)}
                    required
                    className="text-xs h-8 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Patient Initials
                  </label>
                  <Input
                    value={patientInitials}
                    onChange={(e) => setPatientInitials(e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Hospital / Surgery Center
                </label>
                <Input
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className="text-xs h-8"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="font-semibold">
                  Launch Runcard to Line
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MeshShell>
  );
}
