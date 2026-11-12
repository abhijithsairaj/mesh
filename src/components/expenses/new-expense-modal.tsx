"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ExpenseClaim, ExpenseCategory } from "@/types/mesh-expenses";
import { X, Wallet, Upload, CheckCircle2 } from "lucide-react";

interface NewExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (claim: Omit<ExpenseClaim, "id">) => void;
}

export function NewExpenseModal({ isOpen, onClose, onSubmit }: NewExpenseModalProps) {
  const [claimantName, setClaimantName] = useState("Arun Nair");
  const [claimantBadgeId, setClaimantBadgeId] = useState("EMP-001");
  const [claimantRole, setClaimantRole] = useState("Lead Machinist");
  const [category, setCategory] = useState<ExpenseCategory>("tooling");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState<number>(12500);
  const [currency, setCurrency] = useState<"INR" | "USD" | "EUR">("INR");
  const [receiptNumber, setReceiptNumber] = useState("INV-IND-8812");
  const [receiptVendor, setReceiptVendor] = useState("Sandvik Coromant India");
  const [linkedProject, setLinkedProject] = useState("Titanium Cranial PSI Reconstruction");
  const [taxDeductible, setTaxDeductible] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const claimNumber = `EXP-2026-${Math.floor(100 + Math.random() * 900)}`;

    onSubmit({
      claimNumber,
      claimantName,
      claimantBadgeId,
      claimantRole,
      category,
      description,
      amount,
      currency,
      expenseDate: new Date().toISOString().substring(0, 10),
      receiptNumber,
      receiptVendor,
      status: "pending",
      linkedProject,
      taxDeductible,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Submit Expense Claim</h2>
              <p className="text-xs text-muted-foreground">Operator & Contractor Reimbursement</p>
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
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Claimant Name</Label>
              <Input
                value={claimantName}
                onChange={(e) => setClaimantName(e.target.value)}
                required
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Badge ID</Label>
              <Input
                value={claimantBadgeId}
                onChange={(e) => setClaimantBadgeId(e.target.value)}
                required
                className="h-8 text-xs font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Category</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="tooling">Tooling & Inserts</option>
                <option value="machine_parts">Machine Spares</option>
                <option value="calibration_lab">Calibration & Metrology</option>
                <option value="travel_onsite">Surgeon / On-site Travel</option>
                <option value="clinical_eval">Clinical Evaluations</option>
                <option value="materials">Raw Materials</option>
                <option value="utilities">General Consumables</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Claim Amount ({currency})</Label>
              <Input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                required
                className="h-8 text-xs font-mono font-bold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold">Description / Purpose</Label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Emergency tooling replacement for titanium batch milling..."
              required
              rows={2}
              className="w-full p-2.5 rounded-lg border border-border/80 bg-background text-xs resize-none focus:outline-hidden focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Receipt / Bill Number</Label>
              <Input
                value={receiptNumber}
                onChange={(e) => setReceiptNumber(e.target.value)}
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Vendor / Merchant</Label>
              <Input
                value={receiptVendor}
                onChange={(e) => setReceiptVendor(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold">Linked Project / Runcard</Label>
            <Input
              value={linkedProject}
              onChange={(e) => setLinkedProject(e.target.value)}
              className="h-8 text-xs"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-3 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-xs font-bold gap-1 bg-primary text-primary-foreground">
              <Wallet className="h-3.5 w-3.5" /> Submit for Approval
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
