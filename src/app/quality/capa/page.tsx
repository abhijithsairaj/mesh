"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CapaRecord, CapaStage, CapaStore } from "@/lib/capa-store";
import {
  ShieldCheck,
  Plus,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  X,
} from "lucide-react";

const STAGE_LABELS: Record<CapaStage, string> = {
  containment: "1. Containment",
  root_cause: "2. 5-Why Root Cause",
  action_plan: "3. Action Plan",
  effectiveness_check: "4. Effectiveness Check",
  closed: "5. Closed",
};

export default function CapaPage() {
  const [records, setRecords] = useState<CapaRecord[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [linkedNcr, setLinkedNcr] = useState("");
  const [linkedRuncard, setLinkedRuncard] = useState("RC-2026-001");
  const [containment, setContainment] = useState("");
  const [rootCause, setRootCause] = useState("");
  const [actionPlan, setActionPlan] = useState("");
  const [owner, setOwner] = useState("M. Faisal (Lead)");

  useEffect(() => {
    setRecords(CapaStore.getRecords());
    return CapaStore.subscribe(() => setRecords(CapaStore.getRecords()));
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    CapaStore.addCapa({
      title: title.trim(),
      linkedNcrNumber: linkedNcr.trim() || undefined,
      linkedRuncardId: linkedRuncard.trim() || undefined,
      containmentAction: containment.trim() || "Lot isolated pending MRB review.",
      fiveWhyRootCause: rootCause.trim() || "5-Why investigation initiated.",
      correctiveActionPlan: actionPlan.trim() || "Update setup sheet and re-train operators.",
      owner,
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    });
    setTitle("");
    setLinkedNcr("");
    setContainment("");
    setRootCause("");
    setActionPlan("");
    setIsAddOpen(false);
  };

  const openCount = records.filter((r) => r.stage !== "closed").length;
  const closedCount = records.filter((r) => r.stage === "closed").length;

  return (
    <MeshShell>
      <div className="space-y-6 max-w-[1600px] mx-auto pb-8 text-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Closed-Loop CAPA Management
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              ISO 13485 Cl. 8.5.2 Corrective &amp; Preventive Action: Containment → 5-Why Root Cause → Action Plan → Effectiveness Verification.
            </p>
          </div>
          <Button size="sm" onClick={() => setIsAddOpen(true)} className="h-8 gap-1.5 text-xs active:scale-[0.97]">
            <Plus className="h-3.5 w-3.5" /> New CAPA
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-card/80 border-border/80">
            <CardHeader className="pb-1 pt-4 px-4">
              <CardDescription className="text-xs">Total CAPAs</CardDescription>
              <CardTitle className="text-2xl font-black">{records.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-card/80 border-border/80">
            <CardHeader className="pb-1 pt-4 px-4">
              <CardDescription className="text-xs">Active Investigations</CardDescription>
              <CardTitle className="text-2xl font-black text-amber-600">{openCount}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-card/80 border-border/80">
            <CardHeader className="pb-1 pt-4 px-4">
              <CardDescription className="text-xs">Verified &amp; Closed</CardDescription>
              <CardTitle className="text-2xl font-black text-emerald-600">{closedCount}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <div className="space-y-4">
          {records.map((rec) => (
            <Card key={rec.id} className="bg-card/85 border-border/80 shadow-xs">
              <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge className="font-mono text-[11px]">{rec.capaNumber}</Badge>
                    <CardTitle className="text-sm font-bold">{rec.title}</CardTitle>
                    {rec.linkedNcrNumber && (
                      <Badge variant="outline" className="font-mono text-[10px] text-rose-600 border-rose-500/30">
                        {rec.linkedNcrNumber}
                      </Badge>
                    )}
                    {rec.linkedRuncardId && (
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {rec.linkedRuncardId}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={rec.stage === "closed" ? "default" : "outline"} className="text-[10px]">
                      {STAGE_LABELS[rec.stage]}
                    </Badge>
                    {rec.stage !== "closed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          CapaStore.advanceStage(
                            rec.id,
                            rec.stage === "effectiveness_check"
                              ? "Verified across 3 consecutive production lots."
                              : undefined
                          )
                        }
                        className="h-7 text-[11px] gap-1 active:scale-[0.97]"
                      >
                        <span>Advance Stage</span>
                        <ArrowRight className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
                <CardDescription className="text-[11px]">
                  Owner: {rec.owner} | Due: {rec.dueDate} | Created: {rec.createdAt}
                  {rec.closedAt ? ` | Closed: ${rec.closedAt}` : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-4 pb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                  <div className="font-bold text-foreground mb-1 flex items-center gap-1.5">
                    <ClipboardList className="h-3.5 w-3.5 text-primary" /> Containment
                  </div>
                  <p className="text-[11px] text-muted-foreground">{rec.containmentAction}</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                  <div className="font-bold text-foreground mb-1">5-Why Root Cause</div>
                  <p className="text-[11px] text-muted-foreground">{rec.fiveWhyRootCause}</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                  <div className="font-bold text-foreground mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Corrective Action &amp; Effectiveness
                  </div>
                  <p className="text-[11px] text-muted-foreground">{rec.correctiveActionPlan}</p>
                  {rec.effectivenessResult && (
                    <p className="text-[11px] text-emerald-600 font-medium mt-1.5">
                      Verification: {rec.effectivenessResult}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-card border border-border rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <h3 className="font-bold text-base">Initiate New CAPA</h3>
              <button type="button" onClick={() => setIsAddOpen(false)} className="h-7 w-7 rounded-full bg-muted/50 flex items-center justify-center">
                <X className="h-4 w-4" />
              </button>
            </div>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="CAPA Title" required className="h-8 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <Input value={linkedNcr} onChange={(e) => setLinkedNcr(e.target.value)} placeholder="Linked NCR (e.g. NCR-2026-088)" className="h-8 text-xs" />
              <Input value={linkedRuncard} onChange={(e) => setLinkedRuncard(e.target.value)} placeholder="Linked Runcard" className="h-8 text-xs" />
            </div>
            <Input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Owner" className="h-8 text-xs" />
            <Textarea value={containment} onChange={(e) => setContainment(e.target.value)} placeholder="Immediate containment action..." rows={2} className="text-xs" />
            <Textarea value={rootCause} onChange={(e) => setRootCause(e.target.value)} placeholder="5-Why root cause analysis..." rows={2} className="text-xs" />
            <Textarea value={actionPlan} onChange={(e) => setActionPlan(e.target.value)} placeholder="Corrective action plan..." rows={2} className="text-xs" />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Create CAPA</Button>
            </div>
          </form>
        </div>
      )}
    </MeshShell>
  );
}
