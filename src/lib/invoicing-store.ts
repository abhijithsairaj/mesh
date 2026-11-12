"use client";

import { Invoice, InvoiceStatus, InvoiceSummaryMetrics } from "@/types/mesh-invoicing";
import { initialInvoices } from "./invoicing-mock-data";

const STORAGE_KEY = "mesh_invoicing_store_v1";

export class InvoicingStore {
  private static invoices: Invoice[] = [];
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
          } catch {
            // ignore
          }
        }
      });

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          this.invoices = JSON.parse(saved);
          return;
        }
      } catch (e) {
        console.warn("Failed to load invoices from localStorage:", e);
      }
    }
    this.invoices = [...initialInvoices];
  }

  private static persist() {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.invoices));
      } catch (e) {
        console.warn("Storage quota warning saving invoices:", e);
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
}
