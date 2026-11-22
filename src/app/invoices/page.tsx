"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InvoicingStore } from "@/lib/invoicing-store";
import { Invoice, InvoiceStatus, Quote } from "@/types/mesh-invoicing";
import { NewInvoiceModal } from "@/components/invoices/new-invoice-modal";
import { InvoicePreviewModal } from "@/components/invoices/invoice-preview-modal";
import { QuotesTab } from "@/components/invoices/quotes-tab";
import { NewQuoteModal } from "@/components/invoices/new-quote-modal";
import {
  Receipt,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  DollarSign,
  TrendingUp,
  Download,
  Building2,
} from "lucide-react";

export default function InvoicesPage() {
  const [mainSection, setMainSection] = useState<"invoices" | "quotes">("invoices");
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "draft" | "sent" | "paid" | "overdue">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isNewQuoteOpen, setIsNewQuoteOpen] = useState(false);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setInvoices(InvoicingStore.getInvoices());
    setQuotes(InvoicingStore.getQuotes());
    const unsubscribe = InvoicingStore.subscribe(() => {
      setInvoices(InvoicingStore.getInvoices());
      setQuotes(InvoicingStore.getQuotes());
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreateInvoice = (newInv: Omit<Invoice, "id" | "createdAt">) => {
    const created = InvoicingStore.addInvoice(newInv);
    showToast(`Invoice ${created.invoiceNumber} generated & recorded.`);
  };

  const handleCreateQuote = (newQ: Omit<Quote, "id" | "createdAt">) => {
    const created = InvoicingStore.addQuote(newQ);
    showToast(`Quotation ${created.quoteNumber} created and dispatched.`);
  };

  const handleMarkPaid = (invoiceId: string) => {
    InvoicingStore.updateInvoiceStatus(invoiceId, "paid", "NEFT Wire Transfer");
    showToast(`Invoice marked as PAID & reconciled.`);
    if (viewingInvoice?.id === invoiceId) {
      setViewingInvoice((prev) => (prev ? { ...prev, status: "paid" } : null));
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    const matchesTab = activeTab === "all" || inv.status === activeTab;
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inv.linkedProjectName && inv.linkedProjectName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  const metrics = InvoicingStore.getSummaryMetrics();

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Receipt className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-black tracking-tight text-foreground">Client Invoicing & Billing</h1>
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                Gauzy ERP
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Client billing, milestone progress invoices, medical device PO tracking, and GST tax reconciliation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsNewModalOpen(true)}
              className="gap-1.5 h-8 text-xs font-bold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5" /> Generate Invoice
            </Button>
          </div>
        </div>

        {/* Toast */}
        {toastMessage && (
          <div className="p-3 bg-primary/10 border border-primary/30 text-primary rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="h-4 w-4" /> {toastMessage}
          </div>
        )}

        {/* Mode Switch: Invoices vs Quotes */}
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <button
            onClick={() => setMainSection("invoices")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mainSection === "invoices"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground bg-muted/40"
            }`}
          >
            Active Invoices ({invoices.length})
          </button>
          <button
            onClick={() => setMainSection("quotes")}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mainSection === "quotes"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground bg-muted/40"
            }`}
          >
            Estimates & Quotations ({quotes.length})
          </button>
        </div>

        {mainSection === "quotes" ? (
          <QuotesTab
            quotes={quotes}
            onOpenNewQuote={() => setIsNewQuoteOpen(true)}
            onShowToast={showToast}
          />
        ) : (
          <>
            {/* Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Total Invoiced</p>
                <p className="text-xl font-black font-mono text-foreground mt-0.5">
                  ₹{metrics.totalInvoiced.toLocaleString()}
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <FileText className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Collected (Cash In)</p>
                <p className="text-xl font-black font-mono text-emerald-600 mt-0.5">
                  ₹{metrics.totalCollected.toLocaleString()}
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Outstanding AR</p>
                <p className="text-xl font-black font-mono text-amber-600 mt-0.5">
                  ₹{metrics.totalOutstanding.toLocaleString()}
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Clock className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border border-border/80 bg-card/60 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase">Overdue Invoices</p>
                <p className="text-xl font-black font-mono text-destructive mt-0.5">
                  {metrics.overdueCount} Invoices
                </p>
              </div>
              <div className="h-9 w-9 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center">
                <AlertCircle className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls: Search & Tabs */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border/70 w-full sm:w-auto">
            {(["all", "draft", "sent", "paid", "overdue"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  activeTab === tab
                    ? "bg-background text-foreground shadow-2xs border border-border/60"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search invoice #, client, project..."
              className="h-8 pl-8 text-xs bg-background/80"
            />
          </div>
        </div>

        {/* Invoices Table */}
        <Card className="rounded-2xl border border-border/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-muted/40 border-b border-border/80 text-[10px] font-bold text-muted-foreground uppercase">
                  <th className="p-3">Invoice #</th>
                  <th className="p-3">Client Organization</th>
                  <th className="p-3">Linked Program</th>
                  <th className="p-3">Issue Date</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-muted/10 transition-colors">
                    <td className="p-3 font-mono font-bold text-primary">{inv.invoiceNumber}</td>
                    <td className="p-3">
                      <div className="font-semibold text-foreground">{inv.clientName}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{inv.clientGstTaxId}</div>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-foreground font-medium">
                        {inv.linkedProjectName || "—"}
                      </span>
                      {inv.linkedRuncardId && (
                        <div className="text-[10px] font-mono text-muted-foreground">{inv.linkedRuncardId}</div>
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground">{inv.issueDate}</td>
                    <td className="p-3 text-muted-foreground">{inv.dueDate}</td>
                    <td className="p-3 text-right font-mono font-bold text-foreground">
                      {inv.currency} {inv.totalAmount.toLocaleString()}
                    </td>
                    <td className="p-3 text-center">
                      <Badge
                        variant="outline"
                        className={
                          inv.status === "paid"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : inv.status === "overdue"
                            ? "bg-destructive/10 text-destructive border-destructive/20"
                            : inv.status === "sent"
                            ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {inv.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setViewingInvoice(inv)}
                          className="h-7 px-2 text-xs"
                          title="View Printable Invoice"
                        >
                          View
                        </Button>
                        {inv.status !== "paid" && (
                          <Button
                            size="sm"
                            onClick={() => handleMarkPaid(inv.id)}
                            className="h-7 px-2 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                            title="Mark as Paid"
                          >
                            Paid
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        </>
        )}
      </div>

      {/* Modals */}
      <NewInvoiceModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSubmit={handleCreateInvoice}
      />

      <NewQuoteModal
        isOpen={isNewQuoteOpen}
        onClose={() => setIsNewQuoteOpen(false)}
        onSubmit={handleCreateQuote}
      />

      <InvoicePreviewModal
        invoice={viewingInvoice}
        onClose={() => setViewingInvoice(null)}
        onMarkPaid={handleMarkPaid}
      />
    </MeshShell>
  );
}
