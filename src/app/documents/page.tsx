"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ControlledDocument, DocumentCategory, DocumentStatus } from "@/types/mesh-document";
import { DocumentStore, initialDocuments } from "@/lib/document-store";
import {
  FileText,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building2,
  Sparkles,
  Download,
  BookOpen,
  ArrowRight,
  Bookmark,
  Award,
} from "lucide-react";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<ControlledDocument[]>(initialDocuments);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<ControlledDocument | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form state
  const [docNumber, setDocNumber] = useState("SOP-PRD-015");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("sop");
  const [revision, setRevision] = useState("Rev A");
  const [department, setDepartment] = useState("Precision Machining Division");
  const [approvedBy, setApprovedBy] = useState("Director Swaminathan");
  const [summary, setSummary] = useState("");
  const [scope, setScope] = useState("");
  const [clausesStr, setClausesStr] = useState("ISO 13485:2016 Cl. 7.5.1");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    setDocuments(DocumentStore.getDocuments());
    const unsub = DocumentStore.subscribe(() => {
      setDocuments(DocumentStore.getDocuments());
    });
    return () => unsub();
  }, []);

  const handleCreateDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const clauses = clausesStr
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    DocumentStore.addDocument({
      documentNumber: docNumber,
      title,
      category,
      revision,
      effectiveDate: new Date().toISOString().substring(0, 10),
      nextReviewDate: new Date(Date.now() + 365 * 86400000).toISOString().substring(0, 10),
      approvedBy,
      department,
      summary,
      scope: scope || "Unit 1 Cleanroom & Precision Fleet.",
      clausesReferenced: clauses.length > 0 ? clauses : ["ISO 13485:2016 Cl. 4.2"],
      status: "active_released",
      downloadFilename: `${docNumber}_${revision}.pdf`,
    });

    setIsModalOpen(false);
    setTitle("");
    setSummary("");
    setScope("");
    showToast(`Controlled Document ${docNumber} (${revision}) released.`);
  };

  const filteredDocs = documents.filter((d) => {
    const matchesCategory = categoryFilter === "all" || d.category === categoryFilter;
    const matchesSearch =
      d.documentNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.clausesReferenced.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const activeCount = documents.filter((d) => d.status === "active_released").length;

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12 text-xs">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-black tracking-tight text-foreground">
                Controlled Documents & SOP Repository
              </h1>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                ISO 13485 Clause 4.2
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Standard Operating Procedures (SOPs), Work Instructions (WI), Material Safety Data Sheets (MSDS), and Quality Manuals.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              className="gap-1.5 h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Release New SOP
            </Button>
          </div>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="p-3 bg-primary/10 border border-primary/30 text-primary rounded-xl text-xs font-semibold flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> {toastMessage}
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center justify-between">
                <span>Active Released SOPs</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black font-mono text-emerald-600 pt-0.5">
                {activeCount} Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-[10px] text-muted-foreground">Compliant with FDA 21 CFR 820</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center justify-between">
                <span>Annual Review Status</span>
                <Clock className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-black font-mono text-foreground pt-0.5">
                100% Up to Date
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-[10px] text-muted-foreground">Next review cycle: June 2027</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center justify-between">
                <span>Regulatory Clauses</span>
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black font-mono text-indigo-600 pt-0.5">
                8 Standards
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-[10px] text-muted-foreground">ISO 13485, EU MDR, ISO 14644</p>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-xs taste-card">
            <CardHeader className="pb-1 pt-3.5 px-4">
              <CardDescription className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center justify-between">
                <span>Master Quality Manual</span>
                <Award className="h-4 w-4 text-amber-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black font-mono text-foreground pt-0.5">
                QM-ISO-001
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <p className="text-[10px] text-muted-foreground">Rev E Corporate Governance Manual</p>
            </CardContent>
          </Card>
        </div>

        {/* Controls: Category Filter & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border/70 overflow-x-auto w-full sm:w-auto">
            {[
              { id: "all", label: "All Controlled Docs" },
              { id: "sop", label: "Operating Procedures (SOP)" },
              { id: "work_instruction", label: "Work Instructions (WI)" },
              { id: "quality_manual", label: "Quality Manuals" },
              { id: "safety_msds", label: "Safety & EHS" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  categoryFilter === cat.id
                    ? "bg-background text-foreground shadow-2xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search document #, clause, title..."
              className="h-8 pl-8 text-xs bg-background/80"
            />
          </div>
        </div>

        {/* Documents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDocs.map((doc) => (
            <Card
              key={doc.id}
              className="p-4 rounded-xl border border-border/80 bg-card hover:border-primary/50 transition-all shadow-xs space-y-3 taste-card flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                    {doc.documentNumber}
                  </span>
                  <Badge variant="outline" className="text-[10px] font-mono font-semibold">
                    {doc.revision}
                  </Badge>
                </div>

                <h3 className="font-bold text-sm text-foreground leading-snug">
                  {doc.title}
                </h3>

                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {doc.summary}
                </p>

                <div className="flex flex-wrap gap-1 pt-1">
                  {doc.clausesReferenced.map((c, idx) => (
                    <span key={idx} className="px-1.5 py-0.5 rounded bg-muted text-[10px] text-muted-foreground font-mono">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[11px]">
                <div className="text-muted-foreground font-mono">
                  Effective: {doc.effectiveDate}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setViewingDoc(doc)}
                  className="h-7 px-2.5 text-xs font-semibold gap-1.5 active:scale-[0.97]"
                >
                  <FileText className="h-3.5 w-3.5 text-primary" /> View SOP
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Document Detail Viewer Drawer */}
        {viewingDoc && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 text-xs">
            <Card className="w-full max-w-xl bg-card border-border shadow-2xl p-6 space-y-4 animate-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-border/80">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                      {viewingDoc.documentNumber}
                    </span>
                    <Badge variant="outline" className="text-[10px] font-mono font-bold">
                      {viewingDoc.revision}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mt-1">{viewingDoc.title}</h3>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setViewingDoc(null)} className="h-7 w-7 p-0">✕</Button>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 p-3 bg-muted/40 rounded-xl">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold">Department</span>
                    <p className="font-semibold text-foreground">{viewingDoc.department}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold">Approved By</span>
                    <p className="font-semibold text-foreground">{viewingDoc.approvedBy}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold">Effective Date</span>
                    <p className="font-mono text-foreground">{viewingDoc.effectiveDate}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold">Next Review</span>
                    <p className="font-mono text-foreground">{viewingDoc.nextReviewDate}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-1">Scope of Application</h4>
                  <p className="text-xs text-foreground bg-card border border-border/60 p-2.5 rounded-lg leading-relaxed">{viewingDoc.scope}</p>
                </div>

                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-1">Procedure Summary & Quality Control Protocol</h4>
                  <p className="text-xs text-foreground bg-card border border-border/60 p-2.5 rounded-lg leading-relaxed">{viewingDoc.summary}</p>
                </div>

                <div>
                  <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-1">Referenced Regulatory Clauses</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {viewingDoc.clausesReferenced.map((cl, i) => (
                      <Badge key={i} variant="outline" className="text-[10px] font-mono bg-primary/5 text-primary border-primary/30">
                        {cl}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-border/80 flex items-center justify-between">
                <span className="font-mono text-[10px] text-muted-foreground">
                  File: {viewingDoc.downloadFilename}
                </span>
                <Button
                  size="sm"
                  onClick={() => {
                    showToast(`Downloading controlled PDF copy of ${viewingDoc.documentNumber}`);
                  }}
                  className="gap-1.5 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" /> Download Controlled PDF
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Modal: Release New SOP */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 text-xs">
            <Card className="w-full max-w-lg bg-card border-border shadow-xl animate-in zoom-in-95">
              <CardHeader className="pb-3 border-b border-border">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" /> Release Controlled SOP / Procedure
                </CardTitle>
                <CardDescription className="text-xs">
                  Create and release a new quality-controlled document compliant with ISO 13485 Clause 4.2.
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleCreateDocument}>
                <CardContent className="pt-4 space-y-3 max-h-[70vh] overflow-y-auto">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="font-semibold block mb-1">Doc #</label>
                      <Input value={docNumber} onChange={(e) => setDocNumber(e.target.value)} required className="h-8 text-xs font-mono" />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Revision</label>
                      <Input value={revision} onChange={(e) => setRevision(e.target.value)} required className="h-8 text-xs font-mono" />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                        className="w-full h-8 px-2 rounded-lg border border-border bg-background text-xs"
                      >
                        <option value="sop">SOP</option>
                        <option value="work_instruction">Work Instruction</option>
                        <option value="quality_manual">Quality Manual</option>
                        <option value="safety_msds">Safety & EHS</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">Document Title</label>
                    <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Ultrasonic Sonication Validation" required className="h-8 text-xs" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Department</label>
                      <Input value={department} onChange={(e) => setDepartment(e.target.value)} className="h-8 text-xs" />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">QA Approver</label>
                      <Input value={approvedBy} onChange={(e) => setApprovedBy(e.target.value)} className="h-8 text-xs" />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">Scope of Procedure</label>
                    <Input value={scope} onChange={(e) => setScope(e.target.value)} placeholder="Machinery stations or cleanrooms covered..." className="h-8 text-xs" />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">Procedure Summary & Key Quality Gates</label>
                    <textarea
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Summary of critical parameters, tolerances, and calibration steps..."
                      className="w-full h-16 p-2 rounded-lg border border-border bg-background text-xs resize-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="font-semibold block mb-1">ISO / Regulatory Clauses (Comma separated)</label>
                    <Input
                      value={clausesStr}
                      onChange={(e) => setClausesStr(e.target.value)}
                      placeholder="e.g. ISO 13485:2016 Cl. 7.5.1, FDA 21 CFR 820"
                      className="h-8 text-xs font-mono"
                    />
                  </div>
                </CardContent>

                <div className="p-3.5 border-t border-border flex justify-end gap-2 bg-muted/20">
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)} className="h-8 text-xs">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="h-8 text-xs font-semibold">
                    Authorize & Release SOP
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </MeshShell>
  );
}
