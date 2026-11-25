"use client";

import { useState } from "react";
import {
  ShiftProductionLog,
  MachineRunCard,
  ProductionIntervalEntry,
  DowntimeEntry,
  DOWNTIME_CATEGORY_LABELS,
} from "@/types/machine-panel";
import {
  formatTimeSlot,
  suggestNextInterval,
  calculateSlotTargetQty,
  parseTimeInterval,
  calculateOverlappingDowntime,
} from "@/lib/time-slot-utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Clock,
  Plus,
  Wrench,
  Calendar,
  User,
  Sparkles,
  Trash2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

interface ProductionLogTabProps {
  shiftLog: ShiftProductionLog;
  activeRunCard: MachineRunCard | null;
  onAddIntervalRow: (entry: Omit<ProductionIntervalEntry, "id" | "acceptedQty" | "shortfall">) => void;
  onDeleteIntervalRow?: (id: string) => void;
  onAddDowntime: (downtime: Omit<DowntimeEntry, "id">) => void;
  onOpenQuickDowntime: () => void;
}

export function ProductionLogTab({
  shiftLog,
  activeRunCard,
  onAddIntervalRow,
  onDeleteIntervalRow,
  onAddDowntime,
  onOpenQuickDowntime,
}: ProductionLogTabProps) {
  // Inline Add Row Form State
  const [isAddingRow, setIsAddingRow] = useState(false);
  const [timeSlot, setTimeSlot] = useState("09.00 - 10.00");
  const [productName, setProductName] = useState(activeRunCard?.productName || "Titanium Cranial PSI Plate");
  const [runCardNo, setRunCardNo] = useState(activeRunCard?.runCardNo || "RC-2026-001");
  const [cycleTime, setCycleTime] = useState<number>(activeRunCard?.cycleTimeMinutes || 12);
  const [targetQty, setTargetQty] = useState<number>(5);
  const [achievedQty, setAchievedQty] = useState<number>(5);
  const [ncrQty, setNcrQty] = useState<number>(0);
  const [remarks, setRemarks] = useState("");
  const [targetExplanation, setTargetExplanation] = useState<string>("");

  // Open add row with auto-suggested consecutive time interval
  const handleOpenAddInterval = () => {
    const lastEntry = shiftLog.entries[shiftLog.entries.length - 1];
    const nextSlot = suggestNextInterval(lastEntry?.timeSlot);
    const prodName = activeRunCard?.productName || "Titanium Cranial PSI Plate";
    const rcNo = activeRunCard?.runCardNo || "RC-2026-001";
    const ct = activeRunCard?.cycleTimeMinutes || 12;

    setTimeSlot(nextSlot);
    setProductName(prodName);
    setRunCardNo(rcNo);
    setCycleTime(ct);

    // Auto-calculate target pieces based on interval duration and overlapping downtime
    const calc = calculateSlotTargetQty(nextSlot, ct, shiftLog.downtimes);
    setTargetQty(calc.targetQty);
    setAchievedQty(calc.targetQty);
    setNcrQty(0);
    setTargetExplanation(calc.explanation);
    setIsAddingRow(true);
  };

  // Re-calculate target pieces when user edits the time slot
  const handleTimeSlotChange = (val: string) => {
    setTimeSlot(val);
    const parsed = parseTimeInterval(val);
    if (parsed) {
      const calc = calculateSlotTargetQty(val, cycleTime, shiftLog.downtimes);
      setTargetQty(calc.targetQty);
      setAchievedQty(calc.targetQty);
      setTargetExplanation(calc.explanation);
    }
  };

  // Format time on blur (e.g. "10-11" -> "10.00 - 11.00", "11-11.15" -> "11.00 - 11.15")
  const handleTimeSlotBlur = () => {
    const formatted = formatTimeSlot(timeSlot, true);
    if (formatted !== timeSlot) {
      setTimeSlot(formatted);
      const calc = calculateSlotTargetQty(formatted, cycleTime, shiftLog.downtimes);
      setTargetQty(calc.targetQty);
      setAchievedQty(calc.targetQty);
      setTargetExplanation(calc.explanation);
    }
  };

  // Re-calculate target pieces when cycle time changes
  const handleCycleTimeChange = (val: number) => {
    setCycleTime(val);
    const calc = calculateSlotTargetQty(timeSlot, val, shiftLog.downtimes);
    setTargetQty(calc.targetQty);
    setAchievedQty(calc.targetQty);
    setTargetExplanation(calc.explanation);
  };

  const handleCreateRow = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = formatTimeSlot(timeSlot, true);
    onAddIntervalRow({
      timeSlot: formatted,
      productName,
      runCardNo,
      planQty: targetQty,
      cycleTime,
      targetQty,
      achievedQty,
      ncrQty,
      remarks,
    });
    setIsAddingRow(false);
    setRemarks("");
  };

  // Shift Totals Calculation
  const totalTarget = shiftLog.entries.reduce((s, e) => s + e.targetQty, 0);
  const totalAchieved = shiftLog.entries.reduce((s, e) => s + e.achievedQty, 0);
  const totalNcr = shiftLog.entries.reduce((s, e) => s + e.ncrQty, 0);
  const totalAccepted = shiftLog.entries.reduce((s, e) => s + e.acceptedQty, 0);
  const totalShortfall = shiftLog.entries.reduce((s, e) => s + e.shortfall, 0);

  const totalDowntimeMins = shiftLog.downtimes.reduce((s, d) => s + d.durationMinutes, 0);
  const totalDowntimeHours = (totalDowntimeMins / 60).toFixed(1);

  return (
    <div className="space-y-4">
      {/* Shift Context Bar */}
      <div className="p-3.5 rounded-xl bg-card border border-border/80 shadow-2xs flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-foreground font-bold">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            <span>{shiftLog.shiftDate}</span>
          </div>
          <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/30">
            {shiftLog.shiftNumber}
          </Badge>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <User className="h-3.5 w-3.5" />
            <span className="font-semibold text-foreground font-sans">{shiftLog.operatorName}</span>
            <span>({shiftLog.operatorBadgeId})</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-right">
          <div>
            <span className="text-[10px] text-muted-foreground uppercase block font-sans">Shift Duration</span>
            <span className="font-bold text-foreground">{shiftLog.plannedTimeMinutes} mins (8.0h)</span>
          </div>
          <div>
            <span className="text-[10px] text-muted-foreground uppercase block font-sans">Prev Shift Done</span>
            <span className="font-bold text-foreground">{shiftLog.previousShiftCompletedQty} pcs</span>
          </div>
        </div>
      </div>

      {/* Interval / Hourly Production Table Card */}
      <Card className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/20">
          <div>
            <CardTitle className="text-sm font-bold text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span>Interval / Hourly Production Log</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Direct hourly piece count, dimensional NCR rejections, auto-reduced downtime quantities, and accepted totals.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={onOpenQuickDowntime}
              className="h-8 text-xs gap-1.5 border-amber-500/40 text-amber-600 hover:bg-amber-500/10 active:scale-[0.97]"
            >
              <Wrench className="h-3.5 w-3.5" /> + Log Downtime
            </Button>
            <Button
              size="sm"
              onClick={handleOpenAddInterval}
              className="h-8 text-xs font-semibold gap-1.5 bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> + Add Interval
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          {/* Inline Add Interval Drawer Form */}
          {isAddingRow && (
            <form onSubmit={handleCreateRow} className="p-4 bg-primary/5 border-b border-primary/20 space-y-3 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-bold text-xs text-primary flex items-center gap-1.5">
                  <Plus className="h-3.5 w-3.5" /> Log Hourly Production Slot
                </span>
                {targetExplanation && (
                  <Badge variant="outline" className="text-[10px] bg-background text-foreground/80 border-primary/30 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    <span>Auto-calculated: {targetExplanation}</span>
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] text-muted-foreground uppercase font-bold">Time Slot</label>
                    <span className="text-[9px] text-muted-foreground font-mono">e.g. 10-11</span>
                  </div>
                  <Input
                    value={timeSlot}
                    onChange={(e) => handleTimeSlotChange(e.target.value)}
                    onBlur={handleTimeSlotBlur}
                    className="h-8 text-xs font-mono font-semibold"
                    placeholder="10.00 - 11.00"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Run Card No</label>
                  <Input
                    value={runCardNo}
                    onChange={(e) => setRunCardNo(e.target.value)}
                    className="h-8 text-xs font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Cycle Time (m)</label>
                  <Input
                    type="number"
                    step="0.1"
                    value={cycleTime}
                    onChange={(e) => handleCycleTimeChange(Number(e.target.value))}
                    className="h-8 text-xs font-mono"
                    required
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] text-muted-foreground uppercase font-bold">Target Qty</label>
                    <span className="text-[9px] text-emerald-600 font-mono font-bold">Editable</span>
                  </div>
                  <Input
                    type="number"
                    value={targetQty}
                    onChange={(e) => setTargetQty(Number(e.target.value))}
                    className="h-8 text-xs font-mono font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-emerald-600 uppercase font-bold block mb-1">Achieved Qty</label>
                  <Input
                    type="number"
                    value={achievedQty}
                    onChange={(e) => setAchievedQty(Number(e.target.value))}
                    className="h-8 text-xs font-mono font-bold text-emerald-600"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-rose-600 uppercase font-bold block mb-1">NCR / Rej Qty</label>
                  <Input
                    type="number"
                    value={ncrQty}
                    onChange={(e) => setNcrQty(Number(e.target.value))}
                    className="h-8 text-xs font-mono font-bold text-rose-600"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground uppercase font-bold block mb-1">Remarks</label>
                  <Input
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="h-8 text-xs"
                    placeholder="e.g. Normal run"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-primary/20">
                <span className="text-[10px] text-muted-foreground">
                  Format parses &ldquo;10-11&rdquo; &rarr; <strong>10.00 - 11.00</strong>. Target auto-reduces on short slots &amp; idle stoppage.
                </span>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddingRow(false)} className="h-7 text-xs">
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="h-7 text-xs font-bold bg-primary text-primary-foreground">
                    Confirm Interval Row
                  </Button>
                </div>
              </div>
            </form>
          )}

          {/* Table Data */}
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/80 bg-muted/40 font-mono text-[11px] text-muted-foreground uppercase">
                <th className="p-3">Time Slot</th>
                <th className="p-3">Run Card & Product</th>
                <th className="p-3 text-right">Cycle (m)</th>
                <th className="p-3 text-right">Target</th>
                <th className="p-3 text-right">Achieved</th>
                <th className="p-3 text-right">NCR</th>
                <th className="p-3 text-right text-emerald-600 font-bold">Accepted</th>
                <th className="p-3 text-right text-amber-600">Shortfall</th>
                <th className="p-3">Remarks & Downtime</th>
                {onDeleteIntervalRow && <th className="p-3 text-center w-12">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {shiftLog.entries.length === 0 ? (
                <tr>
                  <td colSpan={onDeleteIntervalRow ? 10 : 9} className="p-8 text-center text-muted-foreground text-xs">
                    No intervals logged for this shift yet. Click <strong>+ Add Interval</strong> above.
                  </td>
                </tr>
              ) : (
                shiftLog.entries.map((entry) => {
                  const { totalDowntimeMinutes, matchingDowntimes } = calculateOverlappingDowntime(
                    entry.timeSlot,
                    shiftLog.downtimes
                  );

                  return (
                    <tr key={entry.id} className="hover:bg-muted/20 transition-colors font-mono">
                      <td className="p-3 font-semibold text-foreground whitespace-nowrap">
                        <div>{entry.timeSlot}</div>
                        {totalDowntimeMinutes > 0 && (
                          <span className="text-[10px] text-amber-600 flex items-center gap-1 font-sans">
                            <AlertCircle className="h-2.5 w-2.5 shrink-0" />
                            {totalDowntimeMinutes}m idle in slot
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-primary font-mono">{entry.runCardNo}</div>
                        <div className="text-[11px] text-muted-foreground font-sans truncate max-w-xs">{entry.productName}</div>
                      </td>
                      <td className="p-3 text-right">{entry.cycleTime}</td>
                      <td className="p-3 text-right font-bold text-foreground">{entry.targetQty}</td>
                      <td className="p-3 text-right font-bold text-emerald-600">{entry.achievedQty}</td>
                      <td className="p-3 text-right font-bold text-rose-600">{entry.ncrQty > 0 ? entry.ncrQty : "-"}</td>
                      <td className="p-3 text-right font-black text-emerald-600 bg-emerald-500/5">{entry.acceptedQty}</td>
                      <td className="p-3 text-right font-bold text-amber-600">{entry.shortfall > 0 ? entry.shortfall : "-"}</td>
                      <td className="p-3 text-muted-foreground font-sans text-[11px] max-w-xs">
                        <div className="truncate">{entry.remarks || "—"}</div>
                        {matchingDowntimes.length > 0 && (
                          <div className="text-[10px] text-muted-foreground/80 truncate">
                            Downtime: {matchingDowntimes.map((d) => DOWNTIME_CATEGORY_LABELS[d.category] || d.category).join(", ")}
                          </div>
                        )}
                      </td>
                      {onDeleteIntervalRow && (
                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => onDeleteIntervalRow(entry.id)}
                            className="h-6 w-6 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-colors mx-auto"
                            title="Delete this interval entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </CardContent>

        {/* Shift Totals Footer */}
        <div className="p-4 bg-muted/30 border-t border-border/80 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-[10px] text-muted-foreground uppercase font-sans block">Total Achieved</span>
              <span className="font-black text-foreground text-sm">{totalAchieved} pcs</span>
            </div>
            <div>
              <span className="text-[10px] text-emerald-600 uppercase font-sans block font-bold">Total Accepted</span>
              <span className="font-black text-emerald-600 text-sm">{totalAccepted} pcs</span>
            </div>
            <div>
              <span className="text-[10px] text-rose-600 uppercase font-sans block font-bold">Total Scrap / NCR</span>
              <span className="font-black text-rose-600 text-sm">{totalNcr} pcs</span>
            </div>
            <div>
              <span className="text-[10px] text-amber-600 uppercase font-sans block font-bold">Total Shortfall</span>
              <span className="font-black text-amber-600 text-sm">{totalShortfall} pcs</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-right">
            <div>
              <span className="text-[10px] text-muted-foreground uppercase font-sans block">Total Idle Stoppage</span>
              <span className="font-black text-foreground text-sm">{totalDowntimeMins} mins ({totalDowntimeHours}h)</span>
            </div>
            <div>
              <span className="text-[10px] text-muted-foreground uppercase font-sans block">Active Operator</span>
              <span className="font-bold text-foreground font-sans">{shiftLog.operatorName}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Structured Downtime Logs Table */}
      <Card className="rounded-2xl border border-border/80 bg-card shadow-xs overflow-hidden">
        <CardHeader className="p-4 pb-2 border-b border-border/70 flex items-center justify-between bg-muted/20">
          <div>
            <CardTitle className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Wrench className="h-3.5 w-3.5 text-amber-600" />
              <span>Shift Stoppage & Downtime Register</span>
            </CardTitle>
            <CardDescription className="text-[11px]">
              Classified across all 9 standard downtime categories feeding real-time Availability (AE%)
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[10px] font-mono">
            {shiftLog.downtimes.length} Logged Events
          </Badge>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/70 bg-muted/40 font-mono text-[10px] text-muted-foreground uppercase">
                <th className="p-2.5">Category</th>
                <th className="p-2.5">Time Interval</th>
                <th className="p-2.5 text-right">Duration</th>
                <th className="p-2.5">Run Card</th>
                <th className="p-2.5">Remarks / Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {shiftLog.downtimes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-muted-foreground text-xs">
                    Zero downtime logged for this shift. Continuous operation recorded.
                  </td>
                </tr>
              ) : (
                shiftLog.downtimes.map((dt) => (
                  <tr key={dt.id} className="hover:bg-muted/20 font-mono text-[11px]">
                    <td className="p-2.5 font-sans">
                      <span className="font-semibold text-foreground">
                        {DOWNTIME_CATEGORY_LABELS[dt.category] || dt.category}
                      </span>
                    </td>
                    <td className="p-2.5 text-muted-foreground">
                      {dt.fromTime} – {dt.toTime}
                    </td>
                    <td className="p-2.5 text-right font-black text-amber-600">
                      {dt.durationMinutes} mins
                    </td>
                    <td className="p-2.5 text-primary font-bold">{dt.runCardNo}</td>
                    <td className="p-2.5 text-muted-foreground font-sans text-xs">{dt.remarks || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
