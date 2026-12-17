"use client";

import { Invoice } from "@/types/mesh-invoicing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCompanyProfile } from "@/lib/company-profile-store";
import { X, Printer, Download, Building2, CheckCircle2 } from "lucide-react";

interface InvoicePreviewModalProps {
  invoice: Invoice | null;
  onClose: () => void;
  onMarkPaid?: (id: string) => void;
}

export function InvoicePreviewModal({ invoice, onClose, onMarkPaid }: InvoicePreviewModalProps) {
  const companyProfile = useCompanyProfile();
  if (!invoice) return null;

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-card border border-border/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Top Control Bar */}
        <div className="p-3.5 border-b border-border/80 flex items-center justify-between bg-muted/40 print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs text-foreground font-mono">{invoice.invoiceNumber}</span>
            <Badge
              variant="outline"
              className={
                invoice.status === "paid"
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                  : invoice.status === "overdue"
                  ? "bg-destructive/10 text-destructive border-destructive/30"
                  : "bg-primary/10 text-primary border-primary/30"
              }
            >
              {invoice.status.toUpperCase()}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            {invoice.status !== "paid" && onMarkPaid && (
              <Button
                size="sm"
                onClick={() => onMarkPaid(invoice.id)}
                className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Mark as Paid
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={handlePrint} className="h-7 text-xs gap-1">
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </Button>
            <button
              onClick={onClose}
              className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs bg-background">
          {/* Header */}
          <div className="flex justify-between items-start pb-4 border-b border-border/80">
            <div>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-black text-sm">
                  M
                </div>
                <div>
                  <h1 className="font-black text-sm tracking-tight text-foreground uppercase">{companyProfile.companyName}</h1>
                  <p className="text-[10px] text-muted-foreground">{companyProfile.qualityStandard} Certified Facility</p>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                {companyProfile.address}<br />
                GSTIN: {companyProfile.gstin} | Email: {companyProfile.email}
              </p>
            </div>

            <div className="text-right">
              <span className="text-xl font-black text-foreground tracking-tight">TAX INVOICE</span>
              <p className="text-xs font-mono font-bold text-primary mt-1">{invoice.invoiceNumber}</p>
              <p className="text-[10px] text-muted-foreground">Date: {invoice.issueDate}</p>
              <p className="text-[10px] text-muted-foreground">Due: {invoice.dueDate}</p>
            </div>
          </div>

          {/* Billed To */}
          <div className="grid grid-cols-2 gap-4 p-3 rounded-xl bg-muted/20 border border-border/60">
            <div>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Billed To:</span>
              <p className="font-bold text-foreground text-xs mt-0.5">{invoice.clientName}</p>
              <p className="text-[10px] text-muted-foreground">{invoice.clientAddress}</p>
              <p className="text-[10px] text-muted-foreground font-mono mt-1">GSTIN/Tax ID: {invoice.clientGstTaxId}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Order Reference:</span>
              <p className="font-medium text-foreground text-xs mt-0.5">{invoice.linkedProjectName || "General PO"}</p>
              {invoice.linkedRuncardId && (
                <p className="text-[10px] font-mono text-primary">Runcard: {invoice.linkedRuncardId}</p>
              )}
              <p className="text-[10px] text-muted-foreground mt-1">Terms: {invoice.paymentTerms}</p>
            </div>
          </div>

          {/* Table */}
          <div className="border border-border/80 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/40 border-b border-border/80 text-[10px] font-bold text-muted-foreground uppercase">
                  <th className="p-2.5">#</th>
                  <th className="p-2.5">Description</th>
                  <th className="p-2.5 text-right">Qty</th>
                  <th className="p-2.5 text-right">Unit Rate</th>
                  <th className="p-2.5 text-right">Amount ({invoice.currency})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 font-mono text-xs">
                {invoice.items.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-muted/10">
                    <td className="p-2.5 text-muted-foreground">{idx + 1}</td>
                    <td className="p-2.5 font-sans font-medium text-foreground">{item.description}</td>
                    <td className="p-2.5 text-right">{item.quantity} {item.unit}</td>
                    <td className="p-2.5 text-right">{item.unitRate.toLocaleString()}</td>
                    <td className="p-2.5 text-right font-bold text-foreground">{item.amount.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Breakdown */}
          <div className="flex justify-end">
            <div className="w-64 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal:</span>
                <span>{invoice.currency} {invoice.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax / GST ({invoice.taxRatePct}%):</span>
                <span>{invoice.currency} {invoice.taxAmount.toLocaleString()}</span>
              </div>
              {invoice.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount:</span>
                  <span>-{invoice.currency} {invoice.discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-black text-foreground pt-1.5 border-t border-border/80">
                <span>Total Due:</span>
                <span className="text-primary">{invoice.currency} {invoice.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Payment Status Stamp */}
          <div className="p-3 rounded-xl border border-border/70 bg-muted/20 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-muted-foreground font-semibold">Payment Status:</span>
              <p className="font-bold text-foreground">
                {invoice.status === "paid"
                  ? `PAID in full on ${invoice.paymentDate} (${invoice.paymentMethod})`
                  : `UNPAID — Due by ${invoice.dueDate}`}
              </p>
            </div>
            {invoice.status === "paid" && (
              <div className="px-3 py-1 rounded-lg border-2 border-emerald-600 text-emerald-600 font-black text-xs uppercase tracking-wider transform -rotate-2">
                PAID & CLEARED
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
