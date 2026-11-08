"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { MeshStore } from "@/lib/mesh-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NCRRecord } from "@/types/mesh";
import { MrbDispositionModal } from "@/components/qc/mrb-disposition-modal";
import {
  AlertTriangle,
  Plus,
  ShieldAlert,
  CheckCircle2,
  FileText,
  RotateCcw,
  X,
  ShieldCheck,
} from "lucide-react";

export default function NcrBoardPage() {
  const [ncrs, setNcrs] = useState<NCRRecord[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNcrForMrb, setSelectedNcrForMrb] = useState<NCRRecord | null>(null);

  // New NCR Form State
  const [runcardId, setRuncardId] = useState("RC-2026-001");
  const [defectCategory, setDefectCategory] = useState<NCRRecord["defectCategory"]>("dimensional");
  const [description, setDescription] = useState("");
  const [disposition, setDisposition] = useState<NCRRecord["disposition"]>("quarantine");
  const [qty, setQty] = useState(1);
  const [inspector, setInspector] = useState("M. Faisal (QC Lead)");

  useEffect(() => {
    setNcrs(MeshStore.getNcrs());
    const unsub = MeshStore.subscribe(() => {
      setNcrs(MeshStore.getNcrs());
    });
    return unsub;
  }, []);

  const openCount = ncrs.filter((n) => !n.resolvedAt).length;
  const closedCount = ncrs.filter((n) => !!n.resolvedAt).length;
  const scrapCount = ncrs.filter((n) => n.disposition === "scrap").length;

  const handleCreateNcr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description) return;

    MeshStore.raiseNCR(
      runcardId,
      defectCategory,
      description,
      disposition,
      qty,
      inspector
    );

    setIsModalOpen(false);
    setDescription("");
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Non-Conformance Reports (NCR) & Quarantine Board
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Defect Classification, Material Quarantine, Scrap / Rework Routing & CAPA Corrective Action Logs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Raise New NCR
            </Button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Active Open NCRs</CardDescription>
              <CardTitle className={`text-xl font-bold ${openCount > 0 ? "text-amber-600" : "text-emerald-600"}`}>
                {openCount} Open
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">
                {openCount > 0 ? `${openCount} parts in active quarantine hold` : "All NCRs currently resolved"}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Resolved & Closed NCRs</CardDescription>
              <CardTitle className="text-xl font-bold text-emerald-600">
                {closedCount} Closed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Corrective CAPAs validated</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Scrapped Implant Qty</CardDescription>
              <CardTitle className="text-xl font-bold text-foreground">
                {scrapCount} pcs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-emerald-600 font-medium">Recorded in scrap journal</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">CAPA Corrective Actions</CardDescription>
              <CardTitle className="text-xl font-bold text-blue-600">1 Validated</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Feed rate adjusted on CNC</p>
            </CardContent>
          </Card>
        </div>

        {/* NCR Records Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Non-Conformance Log & Dispositions</CardTitle>
            <CardDescription className="text-xs">
              Any deviation in medical implant manufacturing requires a formal root cause analysis and corrective action.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>NCR #</TableHead>
                  <TableHead>Runcard</TableHead>
                  <TableHead>Defect Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Disposition</TableHead>
                  <TableHead>Inspector</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ncrs.map((ncr) => {
                  const ncrNum = ncr.ncrNumber || ncr.id;
                  const qtyVal = ncr.affectedQty;
                  const insp = ncr.inspectorName;
                  return (
                    <TableRow key={ncr.id}>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {ncrNum}
                      </TableCell>
                      <TableCell className="text-xs font-mono">{ncr.runcardId}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {ncr.defectCategory}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs max-w-sm">
                        <div>{ncr.description}</div>
                        {ncr.correctiveAction && (
                          <div className="text-[10px] text-emerald-600 mt-1 font-medium">
                            <strong>CAPA:</strong> {ncr.correctiveAction}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-xs font-bold text-destructive">
                        {qtyVal} pcs
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            ncr.disposition === "scrap"
                              ? "destructive"
                              : ncr.disposition === "rework"
                              ? "warning"
                              : "outline"
                          }
                          className="text-[10px] uppercase font-bold"
                        >
                          {ncr.disposition}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{insp}</TableCell>
                      <TableCell className="text-right">
                        {!ncr.resolvedAt ? (
                          <Button
                            variant="default"
                            size="xs"
                            onClick={() => setSelectedNcrForMrb(ncr)}
                            className="gap-1 text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold active:scale-[0.97]"
                          >
                            <ShieldCheck className="h-3 w-3" /> MRB Disposition
                          </Button>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            <Badge variant="success" className="text-[10px]">
                              Cleared
                            </Badge>
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => setSelectedNcrForMrb(ncr)}
                              className="gap-1 text-xs text-muted-foreground hover:text-foreground active:scale-[0.97]"
                            >
                              <FileText className="h-3 w-3" /> CAPA Dossier
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Raise New NCR Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <div className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="font-bold text-base text-foreground">Raise Non-Conformance Report (NCR)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="h-7 w-7 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNcr} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Runcard Number
                  </label>
                  <select
                    value={runcardId}
                    onChange={(e) => setRuncardId(e.target.value)}
                    className="w-full bg-muted/40 border border-border rounded-xl p-2 text-xs font-mono text-foreground outline-none"
                  >
                    <option value="RC-2026-001">RC-2026-001 (PSI Cranial)</option>
                    <option value="RC-2026-002">RC-2026-002 (Cervical Cage)</option>
                    <option value="RC-2026-003">RC-2026-003 (Distal Plate)</option>
                    <option value="RC-2026-005">RC-2026-005 (Cortical Screw)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                    Defect Category
                  </label>
                  <select
                    value={defectCategory}
                    onChange={(e) => setDefectCategory(e.target.value as any)}
                    className="w-full bg-muted/40 border border-border rounded-xl p-2 text-xs text-foreground outline-none"
                  >
                    <option value="dimensional">Dimensional Deviation</option>
                    <option value="scratch">Surface Scratch (Ra &gt; 0.8)</option>
                    <option value="porosity">Material Porosity / Flaw</option>
                    <option value="burr">Micro-Burr / Foreign Particulate</option>
                    <option value="thread_defect">Thread Pitch / Defect</option>
                    <option value="foreign_matter">Foreign Matter Contamination</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                    Disposition
                  </label>
                  <select
                    value={disposition}
                    onChange={(e) => setDisposition(e.target.value as any)}
                    className="w-full bg-muted/40 border border-border rounded-xl p-2 text-xs text-foreground outline-none font-bold text-destructive"
                  >
                    <option value="quarantine">Quarantine</option>
                    <option value="rework">Rework</option>
                    <option value="scrap">Scrap</option>
                    <option value="concession">Concession</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-muted-foreground block mb-1">
                    Affected Qty
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                    className="text-xs h-8 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                  Non-Conformance Description & Root Cause Hypothesis
                </label>
                <Input
                  placeholder="e.g. Countersink depth exceeded nominal by 0.08mm on drill step..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="text-xs h-9"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-amber-600 hover:bg-amber-700 text-white font-semibold">
                  Register NCR & Quarantine
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Material Review Board (MRB) Disposition & CAPA Modal */}
      {selectedNcrForMrb && (
        <MrbDispositionModal
          ncr={selectedNcrForMrb}
          isOpen={!!selectedNcrForMrb}
          onClose={() => setSelectedNcrForMrb(null)}
          onResolved={() => setNcrs(MeshStore.getNcrs())}
        />
      )}
    </MeshShell>
  );
}
