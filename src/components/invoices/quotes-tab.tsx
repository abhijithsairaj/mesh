"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Quote } from "@/types/mesh-invoicing";
import { InvoicingStore } from "@/lib/invoicing-store";
import {
  FileText,
  Search,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Building2,
  DollarSign,
} from "lucide-react";

interface QuotesTabProps {
  quotes: Quote[];
  onOpenNewQuote: () => void;
  onShowToast: (msg: string) => void;
}

export function QuotesTab({ quotes, onOpenNewQuote, onShowToast }: QuotesTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewingQuote, setViewingQuote] = useState<Quote | null>(null);

  const handleConvert = (quoteId: string) => {
    const inv = InvoicingStore.convertQuoteToInvoice(quoteId);
    if (inv) {
      onShowToast(`Quotation converted to Active Invoice ${inv.invoiceNumber} with 30-day payment term.`);
    }
  };

  const filteredQuotes = quotes.filter((q) => {
    return (
      q.quoteNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.linkedProjectName && q.linkedProjectName.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  return (
    <div className="space-y-4">
      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search quote #, client, project..."
            className="h-8 pl-8 text-xs bg-background/80"
          />
        </div>

        <Button
          size="sm"
          onClick={onOpenNewQuote}
          className="gap-1.5 h-8 text-xs font-semibold bg-primary text-primary-foreground shadow-xs active:scale-[0.97]"
        >
          <FileText className="h-3.5 w-3.5" /> Create Estimate / Quote
        </Button>
      </div>

      {/* Quotes Table */}
      <Card className="rounded-xl border border-border/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead>Quote Number</TableHead>
                <TableHead>Client & Project</TableHead>
                <TableHead>Validity</TableHead>
                <TableHead>Total (Inc. GST)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredQuotes.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-mono font-bold text-foreground">
                    {q.quoteNumber}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-foreground">{q.clientName}</div>
                    {q.linkedProjectName && (
                      <div className="text-[10px] text-muted-foreground">{q.linkedProjectName}</div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-[11px] font-mono text-muted-foreground">Issued: {q.issueDate}</div>
                    <div className="text-[10px] font-mono font-semibold text-foreground">Valid to: {q.validUntil}</div>
                  </TableCell>
                  <TableCell className="font-mono font-bold text-foreground">
                    ₹{q.totalAmount.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-[10px] capitalize font-semibold ${
                        q.status === "converted"
                          ? "bg-purple-500/10 text-purple-600 border-purple-500/30"
                          : q.status === "accepted"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                          : q.status === "sent"
                          ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {q.status === "converted" ? "Converted to Invoice" : q.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setViewingQuote(q)}
                        className="h-7 px-2 text-[10px]"
                      >
                        Preview
                      </Button>
                      {q.status !== "converted" && (
                        <Button
                          size="sm"
                          onClick={() => handleConvert(q.id)}
                          className="h-7 px-2 text-[10px] bg-primary text-primary-foreground font-semibold gap-1 active:scale-[0.97]"
                        >
                          Convert to Invoice <ArrowRight className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Quote Preview Modal */}
      {viewingQuote && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 text-xs">
          <Card className="w-full max-w-lg bg-card border-border shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/80">
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                  Proforma Quotation
                </span>
                <h3 className="text-xl font-black font-mono mt-1 text-foreground">{viewingQuote.quoteNumber}</h3>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setViewingQuote(null)} className="h-7 w-7 p-0">✕</Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Prepared For</span>
                <p className="font-bold text-foreground">{viewingQuote.clientName}</p>
                <p className="text-muted-foreground">{viewingQuote.clientAddress}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Validity Terms</span>
                <p className="font-mono text-muted-foreground">Issued: {viewingQuote.issueDate}</p>
                <p className="font-mono font-bold text-rose-600">Expires: {viewingQuote.validUntil}</p>
              </div>
            </div>

            <div className="border border-border/60 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40">
                  <tr>
                    <th className="p-2">Description</th>
                    <th className="p-2 text-right">Qty</th>
                    <th className="p-2 text-right">Rate</th>
                    <th className="p-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {viewingQuote.items.map((it) => (
                    <tr key={it.id} className="border-t border-border/40">
                      <td className="p-2 font-medium">{it.description}</td>
                      <td className="p-2 text-right font-mono">{it.quantity}</td>
                      <td className="p-2 text-right font-mono">₹{it.unitRate.toLocaleString()}</td>
                      <td className="p-2 text-right font-mono font-bold">₹{it.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-muted/30 rounded-xl space-y-1 font-mono text-[11px] text-right">
              <div>Subtotal: ₹{viewingQuote.subtotal.toLocaleString()}</div>
              <div>GST (18%): ₹{viewingQuote.taxAmount.toLocaleString()}</div>
              {viewingQuote.discountAmount > 0 && <div className="text-emerald-600">Discount: -₹{viewingQuote.discountAmount.toLocaleString()}</div>}
              <div className="text-base font-black text-foreground pt-1 border-t border-border/60">
                Total Estimate: ₹{viewingQuote.totalAmount.toLocaleString()}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <p className="text-[10px] text-muted-foreground italic">
                {viewingQuote.notes || "Official estimate subject to standard Jayon Surgical supply terms."}
              </p>
              {viewingQuote.status !== "converted" && (
                <Button
                  size="sm"
                  onClick={() => {
                    handleConvert(viewingQuote.id);
                    setViewingQuote(null);
                  }}
                  className="gap-1.5 text-xs font-semibold"
                >
                  Convert to Invoice <ArrowRight className="h-3 w-3" />
                </Button>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
