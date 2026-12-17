"use client";

import { AccountingExport } from "@/types/mesh";
import { initialAccountingExports } from "./mock-data";
import { InvoicingStore } from "./invoicing-store";
import { ExpensesStore } from "./expenses-store";
import { CompanyProfileStore } from "./company-profile-store";

function escapeXml(unsafe: string): string {
  return String(unsafe).replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return c;
    }
  });
}

type Listener = () => void;

class AccountingStoreService {
  private exports: AccountingExport[] = [];
  private listeners: Set<Listener> = new Set();
  private initialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;

    try {
      const saved = localStorage.getItem("mesh_accounting_exports_v1");
      if (saved) {
        this.exports = JSON.parse(saved);
      } else {
        this.exports = [...initialAccountingExports];
      }
    } catch {
      this.exports = [...initialAccountingExports];
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("mesh_accounting_exports_v1", JSON.stringify(this.exports));
    } catch (err) {
      console.error("Failed to persist accounting exports:", err);
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getExports(): AccountingExport[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return this.exports;
  }

  public async syncToZoho(): Promise<{ success: boolean; syncedCount: number }> {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    let count = 0;
    this.exports = this.exports.map((item) => {
      if (item.targetSystem === "Zoho Books API" && item.status === "ready") {
        count++;
        return { ...item, status: "synced" as const };
      }
      return item;
    });
    this.persist();
    return { success: true, syncedCount: count };
  }

  public generateTallyXml(): string {
    const profile = CompanyProfileStore.getProfile();
    const invoices = InvoicingStore.getInvoices();
    const activeInvoices = invoices.slice(0, 5);

    const voucherXmlEntries = activeInvoices.map((inv) => {
      const dateFormatted = inv.issueDate.replace(/-/g, "");
      return `        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Accounting Voucher View">
            <DATE>${dateFormatted}</DATE>
            <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
            <VOUCHERNUMBER>${escapeXml(inv.invoiceNumber)}</VOUCHERNUMBER>
            <PARTYLEDGERNAME>${escapeXml(inv.clientName)}</PARTYLEDGERNAME>
            <PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>
            <PLACEOFSUPPLY>${escapeXml(profile.address || "Bangalore, India")}</PLACEOFSUPPLY>
            <NARRATION>Mesh Medical Implant Order — ${escapeXml(inv.items.map((i) => i.description).join("; "))}</NARRATION>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${escapeXml(inv.clientName)}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
              <AMOUNT>-${inv.totalAmount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Orthopedic Implant Sales (GST 12%)</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${inv.subtotal.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Output IGST 12%</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>${inv.taxAmount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
          </VOUCHER>
        </TALLYMESSAGE>`;
    }).join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>${escapeXml(profile.companyName)}</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
${voucherXmlEntries}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;
  }
}

export const AccountingStore = new AccountingStoreService();
