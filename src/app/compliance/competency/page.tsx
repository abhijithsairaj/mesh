"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialEmployeeCompetencies } from "@/lib/mock-data";
import { EmployeeCompetency, Qualification } from "@/types/mesh";
import { CompetencyStore } from "@/lib/competency-store";
import {
  Award,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  UserCheck,
  GraduationCap,
  FileCheck,
  Filter,
} from "lucide-react";

export default function CompetencyMatrixPage() {
  const [employees, setEmployees] = useState<EmployeeCompetency[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);

  // New Qualification Form State
  const [targetEmployeeId, setTargetEmployeeId] = useState<string>("emp-01");
  const [newSkillName, setNewSkillName] = useState("");
  const [newCertDate, setNewCertDate] = useState("2026-10-16");
  const [newExpiryDate, setNewExpiryDate] = useState("2028-10-16");

  useEffect(() => {
    setEmployees(CompetencyStore.getEmployees());
    const unsub = CompetencyStore.subscribe(() => {
      setEmployees(CompetencyStore.getEmployees());
    });
    return unsub;
  }, []);

  const filteredEmployees =
    selectedDept === "all"
      ? employees
      : employees.filter((e) => e.department.toLowerCase().includes(selectedDept.toLowerCase()));

  const allQualifications = employees.flatMap((e) => e.qualifications);
  const totalCertifications = allQualifications.length;
  const expiringSoonCount = allQualifications.filter((q) => q.status === "expiring_soon").length;
  const expiredCount = allQualifications.filter((q) => q.status === "expired").length;
  const activeCount = allQualifications.filter((q) => q.status === "certified").length;

  const handleAddQualification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    const newQual: Qualification = {
      skill: newSkillName.trim(),
      certifiedDate: newCertDate,
      expiryDate: newExpiryDate,
      status: "certified",
    };

    CompetencyStore.addQualification(targetEmployeeId, newQual);
    setNewSkillName("");
    setShowAddModal(false);
  };

  const handleExportCsv = () => {
    const csvContent = CompetencyStore.exportAuditRegisterCsv();
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `iso13485_training_matrix_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Award className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Employee Competency & ISO 13485 Qualifications
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Auditable personnel training matrix, cleanroom gowning certifications, and machine skill qualifications per ISO 13485:2016 Clause 6.2 and FDA 21 CFR Part 820.25.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              className="gap-1.5 text-xs active:scale-[0.97]"
            >
              <Download className="h-3.5 w-3.5" /> Export Audit Register (CSV)
            </Button>
            <Button
              size="sm"
              onClick={() => setShowAddModal(true)}
              className="gap-1.5 text-xs font-semibold shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Record Certification
            </Button>
          </div>
        </div>

        {/* High-Level Compliance Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Total Active Credentials</span>
                <GraduationCap className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {totalCertifications}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Across {employees.length} technical specialists</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Fully Certified & Valid</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                {activeCount}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">100% current on core CNC operations</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Expiring Soon (&lt; 30 Days)</span>
                <Clock className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-amber-600 pt-1">
                {expiringSoonCount}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-amber-600 font-medium">Recertification scheduled this week</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Expired Lockouts</span>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {expiredCount}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">0 operators restricted from stations</p>
            </CardContent>
          </Card>
        </div>

        {/* Mandatory ECN / SOP Training Acknowledgements */}
        {employees.some((e) => (e.pendingTrainings || []).some((t) => !t.acknowledged)) && (
          <Card className="bg-amber-500/5 border-amber-500/30">
            <CardHeader className="pb-2 pt-3 px-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                Pending ECN / SOP Read &amp; Understood Sign-Offs (Poka-Yoke Active)
              </CardTitle>
              <CardDescription className="text-[11px]">
                Triggered automatically when an Engineering Change Notice becomes effective. Operators are gated until acknowledged.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {employees.flatMap((emp) =>
                (emp.pendingTrainings || [])
                  .filter((t) => !t.acknowledged)
                  .map((trn) => (
                    <div
                      key={trn.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-background/80 border border-border/70 text-xs"
                    >
                      <div>
                        <span className="font-bold text-foreground">{emp.name}</span>{" "}
                        <span className="text-muted-foreground">({emp.badgeId})</span> —{" "}
                        <Badge variant="outline" className="font-mono text-[10px] mr-1">
                          {trn.documentRef}
                        </Badge>
                        <span>{trn.title}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => CompetencyStore.acknowledgeTraining(emp.id, trn.id)}
                        className="h-7 text-[11px] shrink-0 active:scale-[0.97]"
                      >
                        Acknowledge &amp; Clear Gate
                      </Button>
                    </div>
                  ))
              )}
            </CardContent>
          </Card>
        )}

        {/* Department Filter Bar */}
        <div className="flex items-center gap-2 border-b border-border/80 pb-3 overflow-x-auto text-xs">
          <span className="text-muted-foreground font-semibold flex items-center gap-1.5 mr-2">
            <Filter className="h-3.5 w-3.5" /> Department:
          </span>
          <button
            type="button"
            onClick={() => setSelectedDept("all")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              selectedDept === "all"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            All Personnel ({employees.length})
          </button>
          <button
            type="button"
            onClick={() => setSelectedDept("Machining")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              selectedDept === "Machining"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            Machining & 5-Axis CNC
          </button>
          <button
            type="button"
            onClick={() => setSelectedDept("Swiss")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              selectedDept === "Swiss"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            Swiss Turn-Mill
          </button>
          <button
            type="button"
            onClick={() => setSelectedDept("Cleanroom")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              selectedDept === "Cleanroom"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            Cleanroom & Packaging
          </button>
          <button
            type="button"
            onClick={() => setSelectedDept("Quality")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              selectedDept === "Quality"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "bg-muted/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            Quality & Regulatory
          </button>
        </div>

        {/* Employee Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEmployees.map((emp) => (
            <Card key={emp.id} className="bg-card/90 border-border/80 shadow-xs flex flex-col justify-between">
              <CardHeader className="pb-3 border-b border-border/60">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      {emp.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <CardTitle className="text-base font-bold text-foreground">
                        {emp.name}
                      </CardTitle>
                      <CardDescription className="text-xs text-muted-foreground font-medium">
                        {emp.role} • <span className="font-mono text-[11px] text-primary">{emp.badgeId}</span>
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs bg-muted/30">
                    {emp.department}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="pt-4 flex-1 space-y-3">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Verified Competencies & Certifications ({emp.qualifications.length})
                </div>
                <div className="space-y-2">
                  {emp.qualifications.map((q, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-border/70 bg-muted/20 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>{q.skill}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-2 font-mono">
                          <span>Certified: {q.certifiedDate}</span>
                          <span>•</span>
                          <span>Expires: {q.expiryDate}</span>
                        </div>
                      </div>

                      <div>
                        {q.status === "certified" && (
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-[10px]">
                            Certified
                          </Badge>
                        )}
                        {q.status === "expiring_soon" && (
                          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[10px] gap-1">
                            <Clock className="h-3 w-3" /> Expiring Soon
                          </Badge>
                        )}
                        {q.status === "expired" && (
                          <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/30 text-[10px]">
                            Expired
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Modal: Record Certification */}
        {showAddModal && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
            <div className="bg-card border border-border/90 rounded-2xl p-6 max-w-lg w-full shadow-xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-border/80">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  <h3 className="text-base font-bold text-foreground">Record Employee Certification</h3>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-muted-foreground hover:text-foreground text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddQualification} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1.5">
                    Target Specialist
                  </label>
                  <select
                    value={targetEmployeeId}
                    onChange={(e) => setTargetEmployeeId(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.badgeId}) — {emp.role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1.5">
                    Qualification / Skill Name
                  </label>
                  <Input
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="e.g. Mitutoyo CMM Calypso Geometric Dimensioning & Tolerancing"
                    className="text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1.5">
                      Certification Date
                    </label>
                    <Input
                      type="date"
                      value={newCertDate}
                      onChange={(e) => setNewCertDate(e.target.value)}
                      className="text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1.5">
                      Expiry Date
                    </label>
                    <Input
                      type="date"
                      value={newExpiryDate}
                      onChange={(e) => setNewExpiryDate(e.target.value)}
                      className="text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-muted/40 border border-border/70 text-[11px] text-muted-foreground flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Automatically logs an auditable entry into the ISO 13485 e-Training register.</span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/80">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddModal(false)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="text-xs font-semibold shadow-xs"
                  >
                    Save Qualification
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </MeshShell>
  );
}
