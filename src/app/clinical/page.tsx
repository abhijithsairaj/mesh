"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ClinicalStore } from "@/lib/clinical-store";
import { ClinicalCase, ClinicalStage } from "@/types/mesh-clinical";
import { NewClinicalCaseModal } from "@/components/clinical/new-clinical-case-modal";
import {
  Stethoscope,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Building2,
  Activity,
  Box,
} from "lucide-react";

export default function ClinicalCasesPage() {
  const [cases, setCases] = useState<ClinicalCase[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setCases(ClinicalStore.getCases());
    const unsubscribe = ClinicalStore.subscribe(() => {
      setCases(ClinicalStore.getCases());
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAddCase = (newCase: Omit<ClinicalCase, "id">) => {
    const created = ClinicalStore.addCase(newCase);
    showToast(`Clinical case ${created.caseNumber} registered into DICOM intake pipeline.`);
  };

  const handleAdvanceStage = (caseId: string, currentStage: ClinicalStage) => {
    const stages: ClinicalStage[] = [
      "ct_intake",
      "cad_planning",
      "surgeon_review",
      "cam_milling",
      "sterile_release",
      "implanted",
    ];
    const currentIndex = stages.indexOf(currentStage);
    if (currentIndex < stages.length - 1) {
      const nextStage = stages[currentIndex + 1];
      ClinicalStore.updateStage(caseId, nextStage);
      showToast(`Case stage advanced to ${nextStage.replace("_", " ").toUpperCase()}`);
    }
  };

  const handleClearSurgeon = (caseId: string) => {
    ClinicalStore.updateApproval(caseId, "cleared_by_surgeon");
    showToast(`Surgeon digital sign-off recorded. Approved for 5-Axis CAM milling.`);
  };

  const filteredCases = cases.filter((c) => {
    const matchesStage = selectedStage === "all" || c.status === selectedStage;
    const matchesSearch =
      c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.patientRefId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.hospitalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.leadSurgeon.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.procedureType.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStage && matchesSearch;
  });

  const activeCasesCount = cases.filter((c) => c.status !== "implanted").length;
  const clearedSurgeonCount = cases.filter((c) => c.approvalStatus === "cleared_by_surgeon").length;

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Stethoscope className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-black tracking-tight text-foreground">Clinical Cases & Patient PSI Clearances</h1>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                Healthcare Pod
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Patient-specific titanium & PEEK implants, surgeon digital clearance approvals, and sterile releases.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5 h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Intake Clinical Case
            </Button>
          </div>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="p-3 bg-primary/10 border border-primary/30 text-primary rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="h-4 w-4" /> {toastMessage}
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Active Cases in Pipeline</p>
                <p className="text-xl font-black font-mono text-primary mt-0.5">{activeCasesCount} PSI Cases</p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Activity className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Surgeon Clearances Logged</p>
                <p className="text-xl font-black font-mono text-emerald-600 mt-0.5">
                  {clearedSurgeonCount} Approved
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Compliance Standard</p>
                <p className="text-xl font-black font-mono text-foreground mt-0.5">ISO 13485 / MDR</p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-muted text-muted-foreground flex items-center justify-center">
                <Building2 className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls: Search & Stage Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border/70 overflow-x-auto w-full sm:w-auto">
            {[
              { id: "all", label: "All Stages" },
              { id: "ct_intake", label: "CT Intake" },
              { id: "cad_planning", label: "CAD Planning" },
              { id: "surgeon_review", label: "Surgeon Review" },
              { id: "cam_milling", label: "CAM Milling" },
              { id: "sterile_release", label: "Sterile Release" },
            ].map((stg) => (
              <button
                key={stg.id}
                onClick={() => setSelectedStage(stg.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedStage === stg.id
                    ? "bg-background text-foreground shadow-2xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {stg.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search case, surgeon, hospital..."
              className="h-8 pl-8 text-xs bg-background/80"
            />
          </div>
        </div>

        {/* Clinical Cases Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCases.map((c) => (
            <Card key={c.id} className="rounded-2xl border border-border/80 shadow-xs hover:border-primary/40 transition-colors p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-primary">{c.caseNumber}</span>
                    <Badge variant="outline" className="text-[10px] font-mono bg-muted/40">
                      {c.patientRefId}
                    </Badge>
                  </div>
                  <h3 className="font-bold text-sm text-foreground mt-1">{c.procedureType}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Building2 className="h-3 w-3 text-primary shrink-0" /> {c.hospitalName}
                  </p>
                </div>

                <Badge
                  variant="outline"
                  className={
                    c.status === "sterile_release" || c.status === "implanted"
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                      : c.status === "surgeon_review"
                      ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                      : "bg-primary/10 text-primary border-primary/30"
                  }
                >
                  {c.status.replace("_", " ").toUpperCase()}
                </Badge>
              </div>

              {/* Surgeon & Bio-Engineer Details */}
              <div className="p-3 rounded-xl bg-muted/30 border border-border/60 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Surgeon Lead</span>
                  <p className="font-semibold text-foreground">{c.leadSurgeon}</p>
                  <p className="text-[10px] text-muted-foreground">{c.surgeonEmail}</p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold">Target Surgery</span>
                  <p className="font-mono font-bold text-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-primary" /> {c.plannedSurgeryDate}
                  </p>
                  <p className="text-[10px] text-muted-foreground font-mono">Eng: {c.leadBiomedicalEngineer}</p>
                </div>
              </div>

              {/* Material & Linked Runcard */}
              <div className="flex items-center justify-between text-xs pt-1 border-t border-border/60">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px] bg-background">
                    {c.implantMaterial}
                  </Badge>
                  {c.linkedRuncardId && (
                    <Link
                      href={`/orders?runcard=${c.linkedRuncardId}`}
                      className="text-[10px] font-mono text-primary hover:underline flex items-center gap-1"
                    >
                      <Box className="h-3 w-3" /> {c.linkedRuncardId}
                    </Link>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5">
                  {c.approvalStatus !== "cleared_by_surgeon" && (
                    <Button
                      size="sm"
                      onClick={() => handleClearSurgeon(c.id)}
                      className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
                    >
                      <ShieldCheck className="h-3 w-3" /> Surgeon Clear
                    </Button>
                  )}

                  {c.status !== "implanted" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAdvanceStage(c.id, c.status)}
                      className="h-7 text-xs gap-1 font-semibold"
                    >
                      Advance <ArrowRight className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <NewClinicalCaseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddCase}
      />
    </MeshShell>
  );
}
