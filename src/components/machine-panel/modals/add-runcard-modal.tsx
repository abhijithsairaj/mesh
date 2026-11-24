"use client";

import { useState } from "react";
import { MachineRunCard } from "@/types/machine-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Box, Plus } from "lucide-react";

interface AddRunCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  machineId: string;
  onSave: (card: Omit<MachineRunCard, "id" | "createdAt" | "updatedAt">) => void;
}

export function AddRunCardModal({
  isOpen,
  onClose,
  machineId,
  onSave,
}: AddRunCardModalProps) {
  const [runCardNo, setRunCardNo] = useState(`RC-2026-${Math.floor(100 + Math.random() * 900)}`);
  const [productName, setProductName] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [cycleTimeMinutes, setCycleTimeMinutes] = useState(10.0);
  const [runCardQty, setRunCardQty] = useState(50);
  const [previousShiftCompletedQty, setPreviousShiftCompletedQty] = useState(0);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !runCardNo.trim()) return;

    onSave({
      runCardNo: runCardNo.trim(),
      machineId,
      productName: productName.trim(),
      partNumber: partNumber.trim() || "PRT-TI-001",
      cycleTimeMinutes,
      runCardQty,
      previousShiftCompletedQty,
      confirmedQty: 0,
      balanceQty: Math.max(0, runCardQty - previousShiftCompletedQty),
      status: "queued",
      operatorName: "Arun Nair (EMP-001)",
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in select-none">
      <div className="relative w-full max-w-md bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Box className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Dispatch New Machine Run Card</h2>
              <p className="text-xs text-muted-foreground">Queued for machine execution</p>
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">Run Card Number</Label>
              <Input
                value={runCardNo}
                onChange={(e) => setRunCardNo(e.target.value)}
                placeholder="RC-2026-005"
                className="mt-1 h-8 text-xs font-mono font-bold"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">Part / Catalog Number</Label>
              <Input
                value={partNumber}
                onChange={(e) => setPartNumber(e.target.value)}
                placeholder="PSI-TI-120"
                className="mt-1 h-8 text-xs font-mono"
                required
              />
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold">Product Description / Surgical Spec</Label>
            <Input
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Titanium Cranial Mesh 1.5mm"
              className="mt-1 h-8 text-xs font-medium"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <Label className="text-xs font-semibold">Cycle (mins)</Label>
              <Input
                type="number"
                step="0.1"
                value={cycleTimeMinutes}
                onChange={(e) => setCycleTimeMinutes(Number(e.target.value))}
                className="mt-1 h-8 text-xs font-mono"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">Batch Qty</Label>
              <Input
                type="number"
                value={runCardQty}
                onChange={(e) => setRunCardQty(Number(e.target.value))}
                className="mt-1 h-8 text-xs font-mono font-bold"
                required
              />
            </div>
            <div>
              <Label className="text-xs font-semibold">Prev Shift Done</Label>
              <Input
                type="number"
                value={previousShiftCompletedQty}
                onChange={(e) => setPreviousShiftCompletedQty(Number(e.target.value))}
                className="mt-1 h-8 text-xs font-mono"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs">
              Dispatch to Queue
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
