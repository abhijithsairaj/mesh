"use client";

import { useState } from "react";
import { QualityCorrectionEntry } from "@/types/machine-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X, AlertTriangle, ShieldAlert } from "lucide-react";

interface QualityIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  runCardNo: string;
  productName: string;
  onSave: (correction: Omit<QualityCorrectionEntry, "id" | "lossTimeMinutes">) => void;
}

export function QualityIssueModal({
  isOpen,
  onClose,
  runCardNo,
  productName,
  onSave,
}: QualityIssueModalProps) {
  const [issueDesc, setIssueDesc] = useState("");
  const [reportingTime, setReportingTime] = useState("09:30");
  const [issueClosedTime, setIssueClosedTime] = useState("09:45");
  const [remarks, setRemarks] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueDesc.trim()) return;

    onSave({
      time: reportingTime,
      productName: productName || "Titanium Cranial PSI Plate",
      runCardNo: runCardNo || "RC-2026-001",
      qualityIssue: issueDesc.trim(),
      reportingTime,
      issueClosedTime,
      qcSign: `Q.C. Lead (${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`,
      setterSign: `Setter (${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`,
      remarks: remarks.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-md bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-rose-500/10">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-rose-500/20 text-rose-700 dark:text-rose-300 flex items-center justify-center font-bold">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Report Quality Non-Conformance</h2>
              <p className="text-xs text-muted-foreground font-mono">{runCardNo}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs">
          <div>
            <Label className="text-xs font-semibold">Defect / Dimension Deviation Description</Label>
            <Textarea
              rows={2}
              value={issueDesc}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setIssueDesc(e.target.value)}
              placeholder="Describe feature deviation, tool wear, burr, or out-of-tolerance reading..."
              className="mt-1 text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">Discovered / Stoppage Time</Label>
              <Input
                type="text"
                value={reportingTime}
                onChange={(e) => setReportingTime(e.target.value)}
                placeholder="09:30"
                className="mt-1 h-8 text-xs font-mono"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">Resolved / Resume Time</Label>
              <Input
                type="text"
                value={issueClosedTime}
                onChange={(e) => setIssueClosedTime(e.target.value)}
                placeholder="09:45"
                className="mt-1 h-8 text-xs font-mono"
                required
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold">Immediate Setter Offset Adjustment / Tool Change</Label>
            <Input
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Altered tool wear offset D04 by -0.04mm"
              className="mt-1 h-8 text-xs"
            />
          </div>

          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-800 dark:text-rose-200">
            <strong>Auto-Sync Rule:</strong> This stoppage will automatically register in the shift downtime log under <code>quality_issue</code>, preventing double counting in OEE.
          </div>

          <div className="pt-2 border-t border-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs">
              Record Quality Stoppage
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
