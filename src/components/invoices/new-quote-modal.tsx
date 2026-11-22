"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Quote, InvoiceCurrency } from "@/types/mesh-invoicing";
import { FileText, Plus, Trash2 } from "lucide-react";

interface NewQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (quote: Omit<Quote, "id" | "createdAt">) => void;
}

export function NewQuoteModal({ isOpen, onClose, onSubmit }: NewQuoteModalProps) {
  const [clientName, setClientName] = useState("Fortis Healthcare Oncology Division");
  const [clientEmail, setClientEmail] = useState("procurement@fortishealthcare.com");
  const [clientAddress, setClientAddress] = useState("Vasant Kunj, New Delhi 110070");
  const [validDays, setValidDays] = useState(30);
  const [currency] = useState<InvoiceCurrency>("INR");
  const [linkedProjectName, setLinkedProjectName] = useState("Maxillofacial Reconstruction Implants");
  const [notes, setNotes] = useState("Quotation valid for 30 calendar days. Standard delivery within 5 working days.");

  const [itemDesc, setItemDesc] = useState("Custom Titanium Cranial Mesh Plate");
  const [itemCategory, setItemCategory] = useState<any>("precision_parts");
  const [itemQty, setItemQty] = useState(1);
  const [itemRate, setItemRate] = useState(145000);
  const [discountAmount, setDiscountAmount] = useState(0);

  if (!isOpen) return null;

  const subtotal = itemQty * itemRate;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxableAmount * 0.18);
  const totalAmount = taxableAmount + taxAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const issueDate = new Date().toISOString().substring(0, 10);
    const validUntil = new Date(Date.now() + validDays * 86400000).toISOString().substring(0, 10);
    const quoteNumber = `QT-2026-${Math.floor(100 + Math.random() * 900)}`;

    onSubmit({
      quoteNumber,
      clientName,
      clientEmail,
      clientAddress,
      issueDate,
      validUntil,
      currency,
      items: [
        {
          id: `qi-${Date.now()}`,
          description: itemDesc,
          category: itemCategory,
          quantity: itemQty,
          unit: "piece",
          unitRate: itemRate,
          amount: subtotal,
        },
      ],
      subtotal,
      taxRatePct: 18,
      taxAmount,
      discountAmount,
      totalAmount,
      status: "sent",
      linkedProjectName,
      notes,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-card border-border shadow-xl animate-in zoom-in-95 text-xs">
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" /> Create Formal Proforma Estimate & Quote
          </CardTitle>
          <CardDescription className="text-xs">
            Commercial proposal with line items, GST tax reconciliation, and 1-click invoice conversion.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="pt-4 space-y-3 max-h-[70vh] overflow-y-auto">
            <div>
              <label className="font-semibold block mb-1">Client Entity</label>
              <Input value={clientName} onChange={(e) => setClientName(e.target.value)} required className="h-8 text-xs" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold block mb-1">Client Email</label>
                <Input value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} required className="h-8 text-xs" />
              </div>
              <div>
                <label className="font-semibold block mb-1">Validity (Days)</label>
                <Input type="number" min="7" max="90" value={validDays} onChange={(e) => setValidDays(+e.target.value)} className="h-8 text-xs" />
              </div>
            </div>

            <div>
              <label className="font-semibold block mb-1">Billing Address</label>
              <Input value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} className="h-8 text-xs" />
            </div>

            <div className="p-3 bg-muted/40 rounded-xl space-y-2 border border-border/60">
              <span className="font-bold text-[11px] uppercase tracking-wider text-muted-foreground block">
                Primary Deliverable / Line Item
              </span>
              <Input
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                placeholder="Item or Service description..."
                className="h-8 text-xs"
                required
              />
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-muted-foreground">Qty</label>
                  <Input type="number" min="1" value={itemQty} onChange={(e) => setItemQty(+e.target.value)} className="h-7 text-xs" />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground">Unit Rate (₹)</label>
                  <Input type="number" min="0" value={itemRate} onChange={(e) => setItemRate(+e.target.value)} className="h-7 text-xs" />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground">Discount (₹)</label>
                  <Input type="number" min="0" value={discountAmount} onChange={(e) => setDiscountAmount(+e.target.value)} className="h-7 text-xs" />
                </div>
              </div>

              <div className="pt-2 border-t border-border/50 flex justify-between font-mono text-[11px]">
                <span>Tax (GST 18%): ₹{taxAmount.toLocaleString()}</span>
                <span className="font-bold text-foreground">Total: ₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <label className="font-semibold block mb-1">Linked Project (Optional)</label>
              <Input value={linkedProjectName} onChange={(e) => setLinkedProjectName(e.target.value)} className="h-8 text-xs" />
            </div>

            <div>
              <label className="font-semibold block mb-1">Commercial Notes & Terms</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full h-14 p-2 rounded-lg border border-border bg-background text-xs resize-none"
              />
            </div>
          </CardContent>

          <div className="p-3.5 border-t border-border flex justify-end gap-2 bg-muted/20">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8 text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-8 text-xs font-semibold">
              Issue Quotation
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
