"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialAccountingExports } from "@/lib/mock-data";
import { AccountingExport } from "@/types/mesh";
import {
  FileSpreadsheet,
  CheckCircle2,
  Download,
  RefreshCw,
  Server,
  ArrowRight,
  Copy,
  Check,
  FileText,
  Building2,
  TrendingUp,
  Receipt,
  FileCheck,
  AlertCircle,
  Code2,
} from "lucide-react";

function escapeXml(unsafe: string): string {
  return String(unsafe).replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return c;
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
    USD: { symbol: "$", rate: 0.012 }, // 1 USD ≈ 83.3 INR
    EUR: { symbol: "€", rate: 0.011 }, // 1 EUR ≈ 90.9 INR
  };

  const formatCurrency = (inrAmount: number) => {
    const { symbol, rate } = currencyRates[selectedCurrency] || currencyRates.INR;
    const converted = Math.round(inrAmount * rate);
    return `${symbol}${converted.toLocaleString()}`;
  };

  const sym = currencyRates[selectedCurrency].symbol;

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
        <!-- Sales Invoice & Delivery Challan Voucher -->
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
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Accounting & ERP Integration Bridge
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Automated export gateway to Tally Prime (XML) and Zoho Books REST API. Medical device GST vouchers, HSN 9021 classifications, and inventory consumption journals.
            </p>
          </div>

          {/* Currency Switcher & Actions */}
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-muted/60 border border-border/80 rounded-lg p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setSelectedCurrency("INR")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  selectedCurrency === "INR"
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => setSelectedCurrency("USD")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  selectedCurrency === "USD"
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                $ USD
              </button>
              <button
                type="button"
                onClick={() => setSelectedCurrency("EUR")}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  selectedCurrency === "EUR"
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                € EUR
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleSyncToZoho}
              disabled={isSyncing}
              className="gap-2 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-primary" : ""}`} />
              {isSyncing ? "Syncing API..." : "Sync Zoho Books"}
            </Button>

            <Button
              size="sm"
              onClick={downloadXmlFile}
              className="gap-2 text-xs font-semibold shadow-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export Tally XML
            </Button>
          </div>
        </div>

        {/* Sync Feedback Alert */}
        {syncFeedback && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between">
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
          <div className="p-4 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <Server className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-foreground flex items-center gap-2">
                  <span>Tally Prime Server Gateway</span>
                  <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                    Online (Port 9000)
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Host: <span className="font-mono">192.168.1.120:9000</span> | XML Voucher Import Ready
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-muted-foreground">HTTP-POST</span>
          </div>

          <div className="p-4 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-foreground flex items-center gap-2">
                  <span>Zoho Books REST API v3</span>
                  <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/30">
                    OAuth2 Token Active
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Org ID: <span className="font-mono">778129031</span> (Jayon Surgical Systems Pvt Ltd)
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-muted-foreground">JSON REST</span>
          </div>
        </div>

        {/* High-Level Accounting Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Pending ERP Sync</span>
                <Receipt className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {sym}{totalReadyAmount.toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                {formatCurrency(totalReadyAmount)}
              </CardTitle>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Synced Month-To-Date</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                {formatCurrency(totalSyncedAmount)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">Scrap & sales ledger up-to-date</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>HSN Code 9021</span>
                <FileCheck className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-blue-600 pt-1">
                12% GST
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Orthopedic & cranial implants</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Material Consumption</span>
                <FileText className="h-4 w-4 text-purple-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-purple-600 pt-1">
                {formatCurrency(96500)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Ti & PEEK store stock deductions</p>
            </CardContent>
          </Card>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-border/80 space-x-2">
          <button
            type="button"
            onClick={() => setActiveTab("sales")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "sales"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Outward Sales Invoices & Challans ({exports.filter((e) => e.exportType === "sales_invoices").length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("consumption")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "consumption"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Material Consumption Journals ({exports.filter((e) => e.exportType === "material_consumption").length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("scrap")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "scrap"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Scrap & Defect Write-offs ({exports.filter((e) => e.exportType === "scrap_journal").length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("xml_preview")}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors duration-100 ease-out ${
              activeTab === "xml_preview"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Tally XML Engine Preview
          </button>
        </div>

        {/* Tab 1: Sales Invoices & Delivery Challans */}
        {activeTab === "sales" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold">Dispatched Batches & Sales Invoicing</CardTitle>
                  <CardDescription className="text-xs">
                    Vouchers auto-generated from QA-released eDHR batches and Courier Delivery Challans.
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-mono">
                  HSN 9021 | 12% IGST / CGST+SGST
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-28">Voucher ID</TableHead>
                    <TableHead>Reference / Hospital Consignment</TableHead>
                    <TableHead>Target System</TableHead>
                    <TableHead>HSN Code</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Amount ({selectedCurrency})</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exports
                    .filter((e) => e.exportType === "sales_invoices")
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono text-xs font-bold text-foreground">
                          {item.id.toUpperCase()}
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-xs text-foreground">{item.referenceBatch}</div>
                          <div className="text-[11px] text-muted-foreground">Export Date: {item.exportDate}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-mono bg-muted/40">
                            {item.targetSystem}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{item.hsnCode}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{item.itemCount} unit</TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                          {formatCurrency(item.totalAmountINR)}
                        </TableCell>
                        <TableCell>
                          {item.status === "synced" ? (
                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Synced
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-xs">
                              Ready for Sync
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setActiveTab("xml_preview")}
                            className="text-xs gap-1 text-primary hover:text-primary"
                          >
                            <span>Inspect XML</span>
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 2: Material Consumption */}
        {activeTab === "consumption" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold">Raw Material Consumption Journal</CardTitle>
                  <CardDescription className="text-xs">
                    Inventory deductions debiting WIP Manufacturing and crediting Raw Material Stock (Ti-6Al-4V ELI & PEEK).
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-mono">
                  HSN 8108 / HSN 3911
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-28">Journal ID</TableHead>
                    <TableHead>Production Lot / Reference</TableHead>
                    <TableHead>Target System</TableHead>
                    <TableHead>Material HSN</TableHead>
                    <TableHead className="text-right">Issued Lots</TableHead>
                    <TableHead className="text-right">Cost ({selectedCurrency})</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exports
                    .filter((e) => e.exportType === "material_consumption")
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono text-xs font-bold text-foreground">
                          {item.id.toUpperCase()}
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-xs text-foreground">{item.referenceBatch}</div>
                          <div className="text-[11px] text-muted-foreground">Recorded: {item.exportDate}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-mono bg-muted/40">
                            {item.targetSystem}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{item.hsnCode}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{item.itemCount} lots</TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-foreground">
                          {formatCurrency(item.totalAmountINR)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-xs">
                            Ready for Sync
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleSyncToZoho}
                            className="text-xs gap-1"
                          >
                            <RefreshCw className="h-3 w-3" /> Post Journal
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 3: Scrap & Defect Write-offs */}
        {activeTab === "scrap" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-bold">Scrap & Defect Expense Write-offs</CardTitle>
                  <CardDescription className="text-xs">
                    Automated cost journal imported from QC NCR disposition (PEEK dimensional failure, Swiss bar remnants).
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-mono">
                  GL Account 50210
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-28">Voucher ID</TableHead>
                    <TableHead>NCR Reference / Material Defect</TableHead>
                    <TableHead>Target System</TableHead>
                    <TableHead>HSN Code</TableHead>
                    <TableHead className="text-right">Scrap Qty</TableHead>
                    <TableHead className="text-right">Write-off Loss ({selectedCurrency})</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exports
                    .filter((e) => e.exportType === "scrap_journal")
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono text-xs font-bold text-foreground">
                          {item.id.toUpperCase()}
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-xs text-foreground">{item.referenceBatch}</div>
                          <div className="text-[11px] text-muted-foreground">Disposition Date: {item.exportDate}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-mono bg-muted/40">
                            {item.targetSystem}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{item.hsnCode}</TableCell>
                        <TableCell className="text-right font-mono text-xs">{item.itemCount} units</TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-rose-600">
                          {formatCurrency(item.totalAmountINR)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/30 text-xs gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Synced to GL
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tab 4: Tally XML Engine Live Preview */}
        {activeTab === "xml_preview" && (
          <Card className="bg-card/90 border-border/80 shadow-xs">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-primary" />
                  Live Tally Prime XML Voucher Payload
                </CardTitle>
                <CardDescription className="text-xs">
                  Formatted according to Tally XML Schema for seamless drag-and-drop or HTTP server import.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyXml}
                  className="gap-1.5 text-xs"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy XML"}
                </Button>
                <Button
                  size="sm"
                  onClick={downloadXmlFile}
                  className="gap-1.5 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" /> Download .xml
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="p-4 rounded-xl bg-muted/70 font-mono text-xs text-foreground overflow-x-auto max-h-[480px] border border-border/70 leading-relaxed">
                <pre>{sampleTallyXml}</pre>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MeshShell>
  );
}
