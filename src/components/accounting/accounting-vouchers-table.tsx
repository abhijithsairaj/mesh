"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AccountingExport } from "@/types/mesh";
import { CheckCircle2, ArrowRight } from "lucide-react";

interface AccountingVouchersTableProps {
  exports: AccountingExport[];
  activeTab: "sales" | "consumption" | "scrap";
  selectedCurrency: "INR" | "USD" | "EUR";
  formatCurrency: (inrAmount: number) => string;
  onInspectXml: () => void;
}

export function AccountingVouchersTable({
  exports,
  activeTab,
  selectedCurrency,
  formatCurrency,
  onInspectXml,
}: AccountingVouchersTableProps) {
  const getExportType = () => {
    switch (activeTab) {
      case "sales":
        return "sales_invoices";
      case "consumption":
        return "material_consumption";
      case "scrap":
        return "scrap_journal";
    }
  };

  const getTitle = () => {
    switch (activeTab) {
      case "sales":
        return "Dispatched Batches & Sales Invoicing";
      case "consumption":
        return "Raw Material Consumption Journal";
      case "scrap":
        return "MRB Non-Conformance Scrap Write-Offs";
    }
  };

  const getDescription = () => {
    switch (activeTab) {
      case "sales":
        return "Vouchers auto-generated from QA-released eDHR batches and Courier Delivery Challans.";
      case "consumption":
        return "Inventory deductions debiting WIP Manufacturing and crediting Raw Material Stock.";
      case "scrap":
        return "Defective units scraped at FAI/Final CMM inspection debited to Manufacturing Overhead Scrap.";
    }
  };

  const filteredItems = exports.filter((e) => e.exportType === getExportType());

  return (
    <Card className="bg-card/90 border-border/80 shadow-xs">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold">{getTitle()}</CardTitle>
            <CardDescription className="text-xs">{getDescription()}</CardDescription>
          </div>
          <Badge variant="outline" className="text-xs font-mono">
            {activeTab === "sales" ? "HSN 9021 | 12% IGST" : "Ledger: Active Facility"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-28">Voucher ID</TableHead>
              <TableHead>Reference / Batch Description</TableHead>
              <TableHead>Target System</TableHead>
              <TableHead>HSN Code</TableHead>
              <TableHead className="text-right">Qty</TableHead>
              <TableHead className="text-right">Amount ({selectedCurrency})</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.map((item) => (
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
                    onClick={onInspectXml}
                    className="text-xs gap-1 text-primary hover:text-primary active:scale-[0.95]"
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
  );
}
