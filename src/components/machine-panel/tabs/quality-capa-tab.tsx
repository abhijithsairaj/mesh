"use client";

import { useState } from "react";
import {
  QualityCorrectionEntry,
  CapaReviewData,
  MachineRunCard,
} from "@/types/machine-panel";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  FileCheck,
  UserCheck,
  Sparkles,
  Layers,
} from "lucide-react";

interface QualityCapaTabProps {
  corrections: QualityCorrectionEntry[];
  capa: CapaReviewData;
  activeRunCard: MachineRunCard | null;
  onAddCorrection: (correction: Omit<QualityCorrectionEntry, "id" | "lossTimeMinutes">) => void;
  onUpdateCapa: (capa: Partial<CapaReviewData>) => void;
}

export function QualityCapaTab({
  corrections,
  capa,
  activeRunCard,
  onAddCorrection,
  onUpdateCapa,
}: QualityCapaTabProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [issueDesc, setIssueDesc] = useState("");
  const [reportingTime, setReportingTime] = useState("09:15");
  const [issueClosedTime, setIssueClosedTime] = useState("09:30");
  const [remarks, setRemarks] = useState("");

  // CAPA editing state
  const [reason, setReason] = useState(capa.reasonForQualityIssue);
  const [corrective, setCorrective] = useState(capa.correctiveAction);
  const [preventive, setPreventive] = useState(capa.preventiveAction);
  const [isSavedCapa, setIsSavedCapa] = useState(false);

  const handleCreateCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueDesc.trim()) return;

    onAddCorrection({
      time: reportingTime,
      productName: activeRunCard?.productName || "Titanium Cranial PSI Plate",
      runCardNo: activeRunCard?.runCardNo || "RC-2026-001",
      qualityIssue: issueDesc.trim(),
      reportingTime,
      issueClosedTime,
      qcSign: `Q.C. Lead (${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`,
      setterSign: `Setter (${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`,
      remarks: remarks.trim() || undefined,
    });

    setIsAdding(false);
    setIssueDesc("");
    setRemarks("");
  };

  const handleSaveCapa = () => {
    onUpdateCapa({
      reasonForQualityIssue: reason,
      correctiveAction: corrective,
      preventiveAction: preventive,
    });
    setIsSavedCapa(true);
    setTimeout(() => setIsSavedCapa(false), 3000);
  };

  const handleSupervisorSignOff = () => {
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 16);
    onUpdateCapa({
      reviewedBy: `M. Faisal (Lead Supervisor) · ${timestamp}`,
      reviewedAt: timestamp,
    });
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Quality Correction Log Card */}
      <Card className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              <CardTitle className="text-sm font-bold text-foreground">
                Dimensional & Quality Correction Log
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Log out-of-tolerance features. Stoppage loss duration automatically syncs into OEE Availability downtime.
            </CardDescription>
          </div>
          <Button
            size="sm"
            onClick={() => setIsAdding(true)}
            className="h-8 text-xs font-semibold gap-1.5 bg-rose-600 hover:bg-rose-700 text-white shadow-xs active:scale-[0.97]"
          >
            <Plus className="h-3.5 w-3.5" /> + Log Correction
          </Button>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          {/* Add Correction Drawer Form */}
          {isAdding && (
            <form onSubmit={handleCreateCorrection} className="p-4 bg-rose-500/5 border-b border-rose-500/20 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-rose-600 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" /> Log Non-Conformance & Machine Stoppage
                </span>
                <span className="text-[10px] text-muted-foreground">Auto-updates shift quality downtime bucket</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-3">
                  <label className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">
                    Defect / Dimensional Deviation Description
                  </label>
                  <Input
                    value={issueDesc}
                    onChange={(e) => setIssueDesc(e.target.value)}
                    placeholder="e.g. Countersink depth reading 1.25mm vs upper spec 1.15mm (0.10mm oversized)"
                    className="h-8 text-xs font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Reporting Time</label>
                  <Input value={reportingTime} onChange={(e) => setReportingTime(e.target.value)} className="h-8 text-xs font-mono" placeholder="09:15" required />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Issue Closed Time</label>
                  <Input value={issueClosedTime} onChange={(e) => setIssueClosedTime(e.target.value)} className="h-8 text-xs font-mono" placeholder="09:30" required />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Setter / Tooling Action</label>
                  <Input value={remarks} onChange={(e) => setRemarks(e.target.value)} className="h-8 text-xs" placeholder="e.g. Adjusted Z-offset on tool 04 by -0.1mm" />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsAdding(false)} className="h-7 text-xs">
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="h-7 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white">
                  Confirm Quality Correction
                </Button>
              </div>
            </form>
          )}

          {/* Correction Log Data Table */}
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/80 bg-muted/40 font-mono text-[11px] text-muted-foreground uppercase">
                <th className="p-3">Time</th>
                <th className="p-3">Run Card & Product</th>
                <th className="p-3">Quality Issue / Defect</th>
                <th className="p-3 text-right">Loss Time</th>
                <th className="p-3">QC Verification</th>
                <th className="p-3">Setter Sign-off</th>
                <th className="p-3">Remarks / Correction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {corrections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground text-xs">
                    No dimensional corrections logged for this shift. 100% conforming production recorded.
                  </td>
                </tr>
              ) : (
                corrections.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/20 transition-colors font-mono">
                    <td className="p-3 font-bold text-foreground whitespace-nowrap">{item.time}</td>
                    <td className="p-3">
                      <div className="font-bold text-primary">{item.runCardNo}</div>
                      <div className="text-[11px] text-muted-foreground font-sans truncate max-w-xs">{item.productName}</div>
                    </td>
                    <td className="p-3 font-sans text-xs font-medium text-rose-700 dark:text-rose-400 max-w-sm">
                      {item.qualityIssue}
                    </td>
                    <td className="p-3 text-right font-black text-rose-600 bg-rose-500/5">
                      {item.lossTimeMinutes} mins
                    </td>
                    <td className="p-3 text-[11px] text-emerald-600 font-sans font-semibold">
                      {item.qcSign || <span className="text-muted-foreground">Pending</span>}
                    </td>
                    <td className="p-3 text-[11px] text-blue-600 font-sans font-semibold">
                      {item.setterSign || <span className="text-muted-foreground">Pending</span>}
                    </td>
                    <td className="p-3 text-[11px] text-muted-foreground font-sans max-w-xs truncate">
                      {item.remarks || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Corrective and Preventive Action (CAPA) Review Card */}
      <Card className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20">
          <div>
            <div className="flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-emerald-600" />
              <CardTitle className="text-sm font-bold text-foreground">
                CAPA Root Cause & Preventive Action Review
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              ISO 13485:2016 Clause 8.5.2 & 8.5.3 mandatory investigation record for lot history.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {isSavedCapa && (
              <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 animate-in fade-in">
                <CheckCircle2 className="h-3 w-3" /> CAPA Saved
              </span>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handleSaveCapa}
              className="h-8 text-xs border-border/80 active:scale-[0.97]"
            >
              Save CAPA Notes
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-muted-foreground uppercase font-bold">
                1. Root Cause Analysis
              </label>
              <Textarea
                rows={3}
                value={reason}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReason(e.target.value)}
                placeholder="Identify root cause (e.g. tool flank wear, thermal drift, fixture deflection)..."
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-emerald-600 uppercase font-bold">
                2. Corrective Action (Immediate)
              </label>
              <Textarea
                rows={3}
                value={corrective}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setCorrective(e.target.value)}
                placeholder="Immediate correction applied to current shift and machine offsets..."
                className="text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-blue-600 uppercase font-bold">
                3. Preventive Action (Future Lots)
              </label>
              <Textarea
                rows={3}
                value={preventive}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPreventive(e.target.value)}
                placeholder="Long-term containment (e.g. automated tool wear monitor, CAM toolpath mod)..."
                className="text-xs"
              />
            </div>
          </div>

          {/* Supervisor Sign-Off & Verification Footer */}
          <div className="pt-3 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20 p-3 rounded-xl">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-primary" />
              <div>
                <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                  Supervisor DHR Quality Review Sign-off
                </span>
                <span className="font-bold text-xs text-foreground font-mono">
                  {capa.reviewedBy || "Pending Supervisor Review & Authorization"}
                </span>
              </div>
            </div>

            {!capa.reviewedBy ? (
              <Button
                size="sm"
                onClick={handleSupervisorSignOff}
                className="h-8 text-xs font-bold gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs active:scale-[0.97]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Sign-Off CAPA (Dual-Key Auth)
              </Button>
            ) : (
              <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-500/40 bg-emerald-500/10 font-mono">
                Verified & Locked
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
