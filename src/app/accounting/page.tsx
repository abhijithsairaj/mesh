"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialAccountingExports } from "@/lib/mock-data";
import { AccountingExport } from "@/types/mesh";
import { TallyXmlPreview } from "@/components/accounting/tally-xml-preview";
import { AccountingVouchersTable } from "@/components/accounting/accounting-vouchers-table";
import {
  FileSpreadsheet,
  CheckCircle2,
  Download,
  RefreshCw,
  Server,
  Building2,
  TrendingUp,
  Receipt,
  FileCheck,
  FileText,
} from "lucide-react";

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

export default function AccountingBridgePage() {
  const [exports, setExports] = useState<AccountingExport[]>(initialAccountingExports);
  const [activeTab, setActiveTab] = useState<"sales" | "consumption" | "scrap" | "xml_preview">("sales");
  const [copied, setCopied] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<"INR" | "USD" | "EUR">("INR");

  const currencyRates: Record<string, { symbol: string; rate: number }> = {
    INR: { symbol: "₹", rate: 1 },
    USD: { symbol: "$", rate: 0.012 },
    EUR: { symbol: "€", rate: 0.011 },
  };

  const formatCurrency = (inrAmount: number) => {
    const { symbol, rate } = currencyRates[selectedCurrency] || currencyRates.INR;
    const converted = Math.round(inrAmount * rate);
    return `${symbol}${converted.toLocaleString()}`;
  };

  const totalReadyAmount = exports
    .filter((e) => e.status === "ready")
    .reduce((sum, e) => sum + e.totalAmountINR, 0);

  const totalSyncedAmount = exports
    .filter((e) => e.status === "synced")
    .reduce((sum, e) => sum + e.totalAmountINR, 0);

  const handleSyncToZoho = () => {
    setIsSyncing(true);
    setSyncFeedback(null);
    setTimeout(() => {
      setExports((prev) =>
        prev.map((item) =>
          item.targetSystem === "Zoho Books API" && item.status === "ready"
            ? { ...item, status: "synced" }
            : item
        )
      );
      setIsSyncing(false);
      setSyncFeedback("Successfully synchronized vouchers with Zoho Books API (Org #778129031).");
    }, 1200);
  };

  const sampleTallyXml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>${escapeXml("Jayon Surgical Systems Pvt Ltd")}</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Accounting Voucher View">
            <DATE>20261015</DATE>
            <VOUCHERNUMBER>${escapeXml("INV-JAYON-2026-041")}</VOUCHERNUMBER>
            <REFERENCE>${escapeXml("DISP-9921 / AIIMS-NEURO-771")}</REFERENCE>
            <PARTYLEDGERNAME>${escapeXml("AIIMS Neuro Surgery Center, New Delhi")}</PARTYLEDGERNAME>
            <PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>
            <ISINVOICE>Yes</ISINVOICE>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${escapeXml("AIIMS Neuro Surgery Center")}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
              <AMOUNT>-85000.00</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${escapeXml("Sales - Custom Cranial Implants (HSN 9021)")}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>75892.86</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${escapeXml("Output IGST @ 12% (Medical Devices)")}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>9107.14</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
          </VOUCHER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;

  const handleCopyXml = () => {
    navigator.clipboard.writeText(sampleTallyXml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadXmlFile = () => {
    const blob = new Blob([sampleTallyXml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TallyPrime_BatchExport_${new Date().toISOString().slice(0, 10)}.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto pb-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                Accounting & ERP Integration Bridge
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Automated export gateway to Tally Prime (XML) and Zoho Books REST API. Medical device GST vouchers, HSN 9021 classifications, and inventory consumption journals.
            </p>
          </div>

          {/* Currency Switcher & Actions */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center bg-muted/60 border border-border/80 rounded-lg p-0.5 text-xs font-medium">
              {(["INR", "USD", "EUR"] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setSelectedCurrency(curr)}
                  className={`px-2 py-1 rounded-md transition-colors ${
                    selectedCurrency === curr
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {curr === "INR" ? "₹ INR" : curr === "USD" ? "$ USD" : "€ EUR"}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleSyncToZoho}
              disabled={isSyncing}
              className="gap-1.5 text-xs h-8"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-primary" : ""}`} />
              {isSyncing ? "Syncing..." : "Sync Zoho Books"}
            </Button>

            <Button
              size="sm"
              onClick={downloadXmlFile}
              className="gap-1.5 text-xs h-8 font-semibold shadow-xs active:scale-[0.97]"
            >
              <Download className="h-3.5 w-3.5" /> Export Tally XML
            </Button>
          </div>
        </div>

        {/* Sync Feedback Alert */}
        {syncFeedback && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{syncFeedback}</span>
            </div>
            <button
              onClick={() => setSyncFeedback(null)}
              className="font-bold hover:underline ml-4 text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* System Connectivity & Integration Status Banner */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <Server className="h-4 w-4" />
              </div>
              <div>
                <div className="font-bold text-xs text-foreground flex items-center gap-1.5">
                  <span>Tally Prime Server Gateway</span>
                  <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                    Online :9000
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Host: <span className="font-mono">192.168.1.120:9000</span> | XML Voucher Import Ready
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-muted-foreground">HTTP-POST</span>
          </div>

          <div className="p-3.5 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <div className="font-bold text-xs text-foreground flex items-center gap-1.5">
                  <span>Zoho Books REST API v3</span>
                  <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                    Token Active
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Org ID: <span className="font-mono">778129031</span> (Jayon Surgical Systems Pvt Ltd)
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-muted-foreground">JSON REST</span>
          </div>
        </div>

        {/* High-Level Accounting Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Pending ERP Sync</span>
                <Receipt className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-foreground pt-0.5 tracking-tight">
                {formatCurrency(totalReadyAmount)}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-amber-600 font-medium">3 vouchers ready for upload</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Synced Month-To-Date</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-emerald-600 pt-0.5 tracking-tight">
                {formatCurrency(totalSyncedAmount)}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-emerald-600 font-medium">Scrap & sales ledger up-to-date</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>HSN Code 9021</span>
                <FileCheck className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-blue-600 pt-0.5 tracking-tight">
                12% GST
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground">Orthopedic & cranial implants</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-1.5 pt-4 px-4">
              <CardDescription className="text-xs font-medium flex items-center justify-between text-muted-foreground">
                <span>Material Consumption</span>
                <FileText className="h-4 w-4 text-purple-600" />
              </CardDescription>
              <CardTitle className="text-2xl font-black text-purple-600 pt-0.5 tracking-tight">
                {formatCurrency(96500)}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3.5">
              <p className="text-xs text-muted-foreground">Ti & PEEK store stock deductions</p>
            </CardContent>
          </Card>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-border/80 space-x-2">
          <button
            type="button"
            onClick={() => setActiveTab("sales")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "sales" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Outward Sales Invoices ({exports.filter((e) => e.exportType === "sales_invoices").length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("consumption")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "consumption" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Material Consumption ({exports.filter((e) => e.exportType === "material_consumption").length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("scrap")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "scrap" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Scrap Write-offs ({exports.filter((e) => e.exportType === "scrap_journal").length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("xml_preview")}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "xml_preview" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Tally XML Engine Preview
          </button>
        </div>

        {/* Active Tab View */}
        {activeTab === "xml_preview" ? (
          <TallyXmlPreview
            xmlCode={sampleTallyXml}
            copied={copied}
            onCopyXml={handleCopyXml}
            onDownloadXml={downloadXmlFile}
          />
        ) : (
          <AccountingVouchersTable
            exports={exports}
            activeTab={activeTab}
            selectedCurrency={selectedCurrency}
            formatCurrency={formatCurrency}
            onInspectXml={() => setActiveTab("xml_preview")}
          />
        )}
      </div>
    </MeshShell>
  );
}
