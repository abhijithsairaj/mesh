"use client";

import { Invoice, InvoiceStatus, InvoiceSummaryMetrics, Quote, QuoteStatus } from "@/types/mesh-invoicing";
import { initialInvoices, initialQuotes } from "./invoicing-mock-data";

const STORAGE_KEY = "mesh_invoicing_store_v1";
const QUOTES_STORAGE_KEY = "mesh_quotes_store_v1";

export class InvoicingStore {
  private static invoices: Invoice[] = [];
  private static quotes: Quote[] = [];
  private static listeners: Set<() => void> = new Set();
  private static isInitialized = false;

  private static init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            this.invoices = JSON.parse(e.newValue);
            this.notify();
          } catch {}
        } else if (e.key === QUOTES_STORAGE_KEY && e.newValue) {
          try {
            this.quotes = JSON.parse(e.newValue);
            this.notify();
          } catch {}
        }
      });

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        this.invoices = saved ? JSON.parse(saved) : [...initialInvoices];
      } catch {
        this.invoices = [...initialInvoices];
      }

      try {
        const savedQuotes = localStorage.getItem(QUOTES_STORAGE_KEY);
        this.quotes = savedQuotes ? JSON.parse(savedQuotes) : [...initialQuotes];
      } catch {
        this.quotes = [...initialQuotes];
      }
      return;
    }
    this.invoices = [...initialInvoices];
    this.quotes = [...initialQuotes];
  }

  private static persist() {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.invoices));
        localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(this.quotes));
      } catch (e) {
        console.warn("Storage quota warning saving invoices and quotes:", e);
      }
    }
    this.notify();
  }

  private static notify() {
    this.listeners.forEach((fn) => fn());
  }

  public static subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public static getInvoices(): Invoice[] {
    this.init();
    return this.invoices;
  }

  public static getSummaryMetrics(): InvoiceSummaryMetrics {
    this.init();
    const totalInvoiced = this.invoices.reduce((sum, inv) => {
      // Normalize USD to INR roughly for metric totals
      const multiplier = inv.currency === "USD" ? 84 : inv.currency === "EUR" ? 90 : 1;
      return sum + inv.totalAmount * multiplier;
    }, 0);

    const totalCollected = this.invoices
      .filter((inv) => inv.status === "paid")
      .reduce((sum, inv) => {
        const multiplier = inv.currency === "USD" ? 84 : inv.currency === "EUR" ? 90 : 1;
        return sum + inv.totalAmount * multiplier;
      }, 0);

    const totalOutstanding = totalInvoiced - totalCollected;
    const overdueCount = this.invoices.filter((inv) => inv.status === "overdue").length;

    return {
      totalInvoiced,
      totalCollected,
      totalOutstanding,
      overdueCount,
    };
  }

  public static addInvoice(invoice: Omit<Invoice, "id" | "createdAt">): Invoice {
    this.init();
    const newInvoice: Invoice = {
      ...invoice,
      id: `inv-${Date.now()}`,
      createdAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };

    this.invoices = [newInvoice, ...this.invoices];
    this.persist();
    return newInvoice;
  }

  public static updateInvoiceStatus(invoiceId: string, status: InvoiceStatus, paymentMethod?: string): void {
    this.init();
    this.invoices = this.invoices.map((inv) => {
      if (inv.id === invoiceId) {
        return {
          ...inv,
          status,
          paymentDate: status === "paid" ? new Date().toISOString().substring(0, 10) : inv.paymentDate,
          paymentMethod: paymentMethod || inv.paymentMethod,
        };
      }
      return inv;
    });
    this.persist();
  }

  public static deleteInvoice(invoiceId: string): void {
    this.init();
    this.invoices = this.invoices.filter((inv) => inv.id !== invoiceId);
    this.persist();
  }

  // ═══════════════════════════════════════════════════════════
  // ESTIMATES & QUOTATIONS (PROFORMAS)
  // ═══════════════════════════════════════════════════════════

  public static getQuotes(): Quote[] {
    this.init();
    return this.quotes;
  }

  public static addQuote(quote: Omit<Quote, "id" | "createdAt">): Quote {
    this.init();
    const newQuote: Quote = {
      ...quote,
      id: `quo-${Date.now()}`,
      createdAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };

    this.quotes = [newQuote, ...this.quotes];
    this.persist();
    return newQuote;
  }

  public static updateQuoteStatus(quoteId: string, status: QuoteStatus): void {
    this.init();
    this.quotes = this.quotes.map((q) => (q.id === quoteId ? { ...q, status } : q));
    this.persist();
  }

  public static convertQuoteToInvoice(quoteId: string): Invoice | null {
    this.init();
    const quote = this.quotes.find((q) => q.id === quoteId);
    if (!quote) return null;

    const num = `INV-2026-${String(this.invoices.length + 50).padStart(3, "0")}`;
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: num,
      clientName: quote.clientName,
      clientEmail: quote.clientEmail,
      clientAddress: quote.clientAddress,
      clientGstTaxId: "33AAACA1234F1Z8",
      issueDate: new Date().toISOString().substring(0, 10),
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().substring(0, 10),
      currency: quote.currency,
      items: quote.items,
      subtotal: quote.subtotal,
      taxRatePct: quote.taxRatePct,
      taxAmount: quote.taxAmount,
      discountAmount: quote.discountAmount,
      totalAmount: quote.totalAmount,
      status: "sent",
      paymentTerms: "Net 30",
      notes: `Converted from Quotation ${quote.quoteNumber}. ${quote.notes || ""}`,
      linkedProjectName: quote.linkedProjectName,
      createdAt: new Date().toISOString().replace("T", " ").substring(0, 16),
    };

    this.quotes = this.quotes.map((q) => (q.id === quoteId ? { ...q, status: "converted", convertedInvoiceId: newInvoice.id } : q));
    this.invoices = [newInvoice, ...this.invoices];
    this.persist();
    return newInvoice;
  }
}
