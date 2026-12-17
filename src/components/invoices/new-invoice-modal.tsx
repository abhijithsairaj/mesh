"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Invoice, InvoiceLineItem, InvoiceCurrency } from "@/types/mesh-invoicing";
import { useCompanyProfile } from "@/lib/company-profile-store";
import { X, Plus, Trash2, Receipt, Building2 } from "lucide-react";

interface NewInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (invoice: Omit<Invoice, "id" | "createdAt">) => void;
}

export function NewInvoiceModal({ isOpen, onClose, onSubmit }: NewInvoiceModalProps) {
  const companyProfile = useCompanyProfile();
  const [clientName, setClientName] = useState("Apollo Hospitals Neurosciences");
  const [clientEmail, setClientEmail] = useState("procurement@apollohospitals.org");
  const [clientAddress, setClientAddress] = useState("21 Greams Lane, Thousand Lights, Chennai 600006");
  const [clientGstTaxId, setClientGstTaxId] = useState("33AAACA1234F1Z8");
  const [currency, setCurrency] = useState<InvoiceCurrency>("INR");
  const [paymentTerms, setPaymentTerms] = useState<Invoice["paymentTerms"]>("Net 30");
  const [dueDate, setDueDate] = useState("2026-12-15");
  const [linkedProjectName, setLinkedProjectName] = useState("Titanium Cranial PSI Reconstruction");
  const [linkedRuncardId, setLinkedRuncardId] = useState("RC-2026-001");
  const [notes, setNotes] = useState("Custom implant manufactured under ISO 13485:2016");

  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: "item-1",
      description: "Titanium Cranial PSI Plate (Bespoke Patient #772)",
      category: "precision_parts",
      quantity: 1,
      unit: "piece",
      unitRate: 145000,
      amount: 145000,
    },
    {
      id: "item-2",
      description: "Bio-Design CAD Modeling & FEA Analysis",
      category: "engineering_consulting",
      quantity: 6,
      unit: "hours",
      unitRate: 4500,
      amount: 27000,
    },
  ]);

  if (!isOpen) return null;

  const handleAddItem = () => {
    const newItem: InvoiceLineItem = {
      id: `item-${Date.now()}`,
      description: "Cleanroom Class 7 Sterilization Release",
      category: "clinical_clearance",
      quantity: 1,
      unit: "batch",
      unitRate: 18000,
      amount: 18000,
    };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((i) => i.id !== id));
  };

  const subtotal = items.reduce((sum, i) => sum + i.amount, 0);
  const taxRatePct = currency === "USD" ? 0 : 18;
  const taxAmount = (subtotal * taxRatePct) / 100;
  const totalAmount = subtotal + taxAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const invoiceNumber = `INV-2026-${Math.floor(100 + Math.random() * 900)}`;

    onSubmit({
      invoiceNumber,
      clientName,
      clientEmail,
      clientAddress,
      clientGstTaxId,
      issueDate: new Date().toISOString().substring(0, 10),
      dueDate,
      currency,
      items,
      subtotal,
      taxRatePct,
      taxAmount,
      discountAmount: 0,
      totalAmount,
      status: "sent",
      paymentTerms,
      notes,
      linkedProjectName,
      linkedRuncardId,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-border/80 flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Receipt className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">Generate Client Invoice</h2>
              <p className="text-xs text-muted-foreground">{companyProfile.companyName} ERP Billing Module</p>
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
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Client Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Client / Hospital Organization</Label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                required
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Billing Email</Label>
              <Input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                required
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">GST / Tax ID</Label>
              <Input
                value={clientGstTaxId}
                onChange={(e) => setClientGstTaxId(e.target.value)}
                className="h-8 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Payment Terms</Label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value as any)}
                className="w-full h-8 px-2.5 rounded-lg border border-border/80 bg-background text-xs"
              >
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days</option>
                <option value="Net 45">Net 45 Days</option>
                <option value="Advance">Advance 100%</option>
              </select>
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-2 pt-2 border-t border-border/60">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold">Invoice Line Items</Label>
              <Button type="button" size="sm" variant="outline" onClick={handleAddItem} className="h-7 text-xs gap-1">
                <Plus className="h-3 w-3" /> Add Item
              </Button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div key={item.id} className="p-2.5 rounded-xl border border-border/70 bg-muted/20 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      value={item.description}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx].description = e.target.value;
                        setItems(next);
                      }}
                      placeholder="Item description..."
                      className="h-7 text-xs flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-muted-foreground hover:text-destructive p-1"
                      title="Remove line"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-[10px] text-muted-foreground">Qty</span>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                          const qty = Math.max(1, parseInt(e.target.value) || 1);
                          const next = [...items];
                          next[idx].quantity = qty;
                          next[idx].amount = qty * next[idx].unitRate;
                          setItems(next);
                        }}
                        className="h-7 text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground">Unit Rate ({currency})</span>
                      <Input
                        type="number"
                        min="0"
                        value={item.unitRate}
                        onChange={(e) => {
                          const rate = parseFloat(e.target.value) || 0;
                          const next = [...items];
                          next[idx].unitRate = rate;
                          next[idx].amount = next[idx].quantity * rate;
                          setItems(next);
                        }}
                        className="h-7 text-xs font-mono"
                      />
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-muted-foreground">Total</span>
                      <div className="h-7 flex items-center justify-end font-bold text-xs font-mono text-foreground">
                        {currency} {item.amount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Summary */}
          <div className="p-3 rounded-xl bg-muted/40 border border-border/80 space-y-1.5 text-xs font-mono">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal:</span>
              <span>{currency} {subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>GST ({taxRatePct}%):</span>
              <span>{currency} {taxAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-bold text-foreground text-sm pt-1 border-t border-border/60">
              <span>Grand Total:</span>
              <span className="text-primary">{currency} {totalAmount.toLocaleString()}</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-xs font-bold gap-1 bg-primary text-primary-foreground">
              <Receipt className="h-3.5 w-3.5" /> Issue & Send Invoice
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
