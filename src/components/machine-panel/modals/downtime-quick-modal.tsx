"use client";

import { useState, useEffect } from "react";
import { DowntimeCategory, DOWNTIME_CATEGORY_LABELS, DowntimeEntry, DowntimeToolDetails } from "@/types/machine-panel";
import { ToolItem } from "@/types/mesh";
import { ALL_DOWNTIME_CATEGORIES } from "@/lib/oee-calculator";
import { parseTimeToken } from "@/lib/time-slot-utils";
import { InventoryStore } from "@/lib/inventory-store";
import { MeshStore } from "@/lib/mesh-store";
import { MaintenanceStore } from "@/lib/maintenance-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Wrench, AlertTriangle, PackageCheck } from "lucide-react";

interface DowntimeQuickModalProps {
  isOpen: boolean;
  onClose: () => void;
  runCardNo: string;
  productName: string;
  machineId?: string;
  operatorName?: string;
  onSave: (dt: Omit<DowntimeEntry, "id">) => void;
}

export function DowntimeQuickModal({
  isOpen,
  onClose,
  runCardNo,
  productName,
  machineId = "STATION-01",
  operatorName = "Machine Operator",
  onSave,
}: DowntimeQuickModalProps) {
  const [category, setCategory] = useState<DowntimeCategory>("tea_break");
  const [fromTime, setFromTime] = useState("09:00");
  const [toTime, setToTime] = useState("09:15");
  const [remarks, setRemarks] = useState("");

  // Tool change specific state
  const [availableTools, setAvailableTools] = useState<ToolItem[]>([]);
  const [selectedToolId, setSelectedToolId] = useState("");
  const [customToolCode, setCustomToolCode] = useState("TL-EM-012");
  const [customToolName, setCustomToolName] = useState("1.5mm Carbide Ball-Nose Endmill");
  const [toolQty, setToolQty] = useState(1);
  const [toolReason, setToolReason] = useState("Optical flank wear / insert chipped");

  useEffect(() => {
    if (isOpen) {
      const tools = InventoryStore.getToolItems();
      setAvailableTools(tools);
      if (tools.length > 0 && !selectedToolId) {
        setSelectedToolId(tools[0].id);
        setCustomToolCode(tools[0].toolCode);
        setCustomToolName(tools[0].name);
      }
    }
  }, [isOpen, selectedToolId]);

  if (!isOpen) return null;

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

  const handleToolSelection = (toolId: string) => {
    setSelectedToolId(toolId);
    if (toolId === "custom") {
      setCustomToolCode("");
      setCustomToolName("");
    } else {
      const match = availableTools.find((t) => t.id === toolId);
      if (match) {
        setCustomToolCode(match.toolCode);
        setCustomToolName(match.name);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let toolDetails: DowntimeToolDetails | undefined = undefined;

    if (category === "tool_change") {
      const effectiveToolCode = customToolCode.trim() || "TOOL-REQ";
      const effectiveToolName = customToolName.trim() || "Machining Tool Insert";

      // Trigger automatic requisition into MeshStore for the Tool Store
      const storeReq = MeshStore.createItemRequest(
        "tooling",
        `${effectiveToolCode} - ${effectiveToolName}`,
        toolQty,
        "pcs",
        operatorName,
        "urgent",
        runCardNo,
        machineId,
        `Tool change stoppage (${durationMinutes} mins): ${toolReason}. Requires store checkout.`
      );

      toolDetails = {
        toolCode: effectiveToolCode,
        toolName: effectiveToolName,
        quantity: toolQty,
        reason: toolReason,
        status: "pending_store_confirmation",
        storeRequestId: storeReq.id,
      };
    } else if (category === "maintenance") {
      MaintenanceStore.addBreakdown({
        id: `cm-${Date.now()}`,
        machineCode: machineId,
        incidentType: "Shopfloor Maintenance Stoppage",
        severity: "major",
        reportedBy: operatorName,
        symptomDescription: remarks.trim() || `Logged via Machine Panel (${fromTime} - ${toTime}) on ${runCardNo}`,
        loggedAt: fromTime,
        isLineHalted: true,
        status: "open",
      });
      MeshStore.setMachineStatus(machineId, "maintenance");
    }

    onSave({
      runCardNo: runCardNo || "RC-2026-001",
      productName: productName || "Titanium Cranial PSI Plate",
      category,
      fromTime,
      toTime,
      durationMinutes,
      remarks: remarks.trim() || undefined,
      toolDetails,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-lg bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-amber-500/10 shrink-0">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold">
              <Wrench className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Log Machine Downtime / Stoppage</h2>
              <p className="text-xs text-muted-foreground font-mono">{runCardNo} &bull; {machineId}</p>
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
        <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs overflow-y-auto">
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

          {/* Tool Change Specific Details */}
          {category === "tool_change" && (
            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 space-y-3">
              <div className="flex items-center gap-1.5 text-blue-700 dark:text-blue-300 font-semibold text-xs">
                <PackageCheck className="h-4 w-4" />
                <span>Tool Store Requisition & Synchronization</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Logging a tool change will automatically dispatch an urgent requisition to the Tool Crib Store panel for verification and stock decrement.
              </p>

              <div>
                <Label className="text-[11px] font-semibold">Select Tool from Tool Crib</Label>
                <select
                  value={selectedToolId}
                  onChange={(e) => handleToolSelection(e.target.value)}
                  className="mt-1 w-full h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground font-mono"
                >
                  {availableTools.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.toolCode} - {t.name}
                    </option>
                  ))}
                  <option value="custom">Other Tool / Non-Catalog Item...</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-[11px] font-semibold">Tool Code</Label>
                  <Input
                    value={customToolCode}
                    onChange={(e) => setCustomToolCode(e.target.value)}
                    placeholder="TL-EM-012"
                    className="mt-1 h-7.5 text-xs font-mono"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <Label className="text-[11px] font-semibold">Tool Description</Label>
                  <Input
                    value={customToolName}
                    onChange={(e) => setCustomToolName(e.target.value)}
                    placeholder="Carbide Endmill 1.5mm"
                    className="mt-1 h-7.5 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-[11px] font-semibold">Quantity</Label>
                  <Input
                    type="number"
                    min={1}
                    value={toolQty}
                    onChange={(e) => setToolQty(parseInt(e.target.value, 10) || 1)}
                    className="mt-1 h-7.5 text-xs font-mono"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <Label className="text-[11px] font-semibold">Replacement Reason</Label>
                  <Input
                    value={toolReason}
                    onChange={(e) => setToolReason(e.target.value)}
                    placeholder="e.g. Chipped cutting edge"
                    className="mt-1 h-7.5 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <Label className="text-xs font-semibold">Remarks / Stoppage Notes</Label>
            <Input
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Scheduled tea break or tool insert chipped"
              className="mt-1 h-8 text-xs"
            />
          </div>

          <div className="pt-2 border-t border-border flex justify-end gap-2 shrink-0">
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
