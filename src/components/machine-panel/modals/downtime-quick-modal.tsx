"use client";

import { useState } from "react";
import { DowntimeCategory, DOWNTIME_CATEGORY_LABELS, DowntimeEntry } from "@/types/machine-panel";
import { ALL_DOWNTIME_CATEGORIES } from "@/lib/oee-calculator";
import { parseTimeToken } from "@/lib/time-slot-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Wrench, Clock, AlertTriangle } from "lucide-react";

interface DowntimeQuickModalProps {
  isOpen: boolean;
  onClose: () => void;
  runCardNo: string;
  productName: string;
  onSave: (dt: Omit<DowntimeEntry, "id">) => void;
}

export function DowntimeQuickModal({
  isOpen,
  onClose,
  runCardNo,
  productName,
  onSave,
}: DowntimeQuickModalProps) {
  const [category, setCategory] = useState<DowntimeCategory>("tea_break");
  const [fromTime, setFromTime] = useState("09:00");
  const [toTime, setToTime] = useState("09:15");
  const [remarks, setRemarks] = useState("");

  if (!isOpen) return null;

  // Calculate duration
  let durationMinutes = 15;
  try {
    const fToken = parseTimeToken(fromTime);
    const tToken = parseTimeToken(toTime);
    if (fToken && tToken) {
      let diff = tToken.totalMinutes - fToken.totalMinutes;
      if (diff <= 0 && tToken.hour < fToken.hour) diff += 24 * 60;
      durationMinutes = diff > 0 ? diff : 15;
    }
  } catch {}

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      runCardNo: runCardNo || "RC-2026-001",
      productName: productName || "Titanium Cranial PSI Plate",
      category,
      fromTime,
      toTime,
      durationMinutes,
      remarks: remarks.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-md bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-amber-500/10">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Log Machine Downtime / Stoppage</h2>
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
            <Label className="text-xs font-semibold">Stoppage Classification (OEE Category)</Label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DowntimeCategory)}
              className="mt-1 w-full h-8.5 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus:outline-hidden focus:ring-1 focus:ring-ring font-medium"
            >
              {ALL_DOWNTIME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {DOWNTIME_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">From Time</Label>
              <Input
                type="text"
                value={fromTime}
                onChange={(e) => setFromTime(e.target.value)}
                placeholder="09:00"
                className="mt-1 h-8 text-xs font-mono"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">To Time</Label>
              <Input
                type="text"
                value={toTime}
                onChange={(e) => setToTime(e.target.value)}
                placeholder="09:15"
                className="mt-1 h-8 text-xs font-mono"
                required
              />
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs font-mono">
            <span className="text-muted-foreground">Auto-Calculated Loss Time:</span>
            <strong className="text-amber-700 dark:text-amber-300 font-bold">{durationMinutes} Minutes</strong>
          </div>

          <div>
            <Label className="text-xs font-semibold">Remarks / Stoppage Notes</Label>
            <Input
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Scheduled tea break or tool insert chipped"
              className="mt-1 h-8 text-xs"
            />
          </div>

          <div className="pt-2 border-t border-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs">
              Record Downtime Event
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
