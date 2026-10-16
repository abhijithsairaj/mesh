"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialJobCostingRecords } from "@/lib/mock-data";
import { JobCostingRecord } from "@/types/mesh";
import {
  Coins,
  TrendingUp,
  Scale,
  Cpu,
  Droplets,
  PackageCheck,
  AlertTriangle,
  ArrowUpRight,
  Download,
} from "lucide-react";

export default function JobCostingPage() {
  const [costRecords] = useState<JobCostingRecord[]>(initialJobCostingRecords);

  const totalWipCost = costRecords.reduce((sum, r) => sum + r.totalManufacturingCostINR, 0);
  const avgMargin = (
    costRecords.reduce((sum, r) => sum + r.grossMarginPercent, 0) / costRecords.length
  ).toFixed(1);

  return (
    <MeshShell>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Coins className="h-5 w-5 text-primary" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Job Costing & Financial Valuation Engine
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Granular manufacturing cost accounting per surgical implant: Raw Material + CNC Machine Hours + Finishing + Packaging + Scrap Overhead.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Download className="h-3.5 w-3.5" /> Export Cost Ledger (CSV)
            </Button>
          </div>
        </div>

        {/* Valuation KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Active WIP Valuation</span>
                <Coins className="h-4 w-4 text-primary" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-foreground pt-1">
                ₹{totalWipCost.toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Across 4 active production runcards</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Average Gross Margin</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-emerald-600 pt-1">
                {avgMargin}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-emerald-600 font-medium">Target threshold: &gt; 50%</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Custom PSI Unit Cost</span>
                <Scale className="h-4 w-4 text-blue-600" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-blue-600 pt-1">
                ₹38,600
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Cranial Mesh Ti (Sales: ₹85,000)</p>
            </CardContent>
          </Card>

          <Card className="bg-card/80 border-border/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium flex items-center justify-between">
                <span>Scrap Cost Recovery</span>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold tracking-tight text-amber-600 pt-1">
                0.8% Loss
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Scrap absorbable in standard batch</p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Cost Breakdown Table */}
        <Card className="border-border/80">
          <CardHeader className="pb-4 border-b border-border/80">
            <CardTitle className="text-base font-bold text-foreground">
              Per-Runcard Manufacturing Cost Breakdown
            </CardTitle>
            <CardDescription className="text-xs">
              Automated aggregation of stores issuance, machine run hours, cleanroom packaging, and scrap overhead.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Runcard & Product</TableHead>
                  <TableHead>Batch Qty</TableHead>
                  <TableHead>Raw Material</TableHead>
                  <TableHead>CNC Machine Run</TableHead>
                  <TableHead>Finishing / Passivation</TableHead>
                  <TableHead>Cleanroom Packaging</TableHead>
                  <TableHead>Scrap Cost</TableHead>
                  <TableHead>Cost / Unit</TableHead>
                  <TableHead>Sales Price</TableHead>
                  <TableHead className="text-right">Gross Margin</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {costRecords.map((rec) => (
                  <TableRow key={rec.id}>
                    <TableCell>
                      <div className="font-mono text-xs font-bold text-primary">{rec.runcardId}</div>
                      <div className="text-xs font-semibold text-foreground mt-0.5">{rec.productName}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{rec.workOrderNumber}</div>
                    </TableCell>
                    <TableCell className="text-xs font-bold font-mono">
                      {rec.batchQty} pcs
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      ₹{rec.rawMaterialCostINR.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      ₹{rec.machineRunCostINR.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      ₹{rec.finishingCostINR.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      ₹{rec.packagingCostINR.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      {rec.scrapOverheadCostINR > 0 ? (
                        <span className="text-destructive font-bold">
                          ₹{rec.scrapOverheadCostINR.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-medium">₹0</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs font-mono font-bold text-foreground">
                      ₹{Math.round(rec.costPerUnitINR).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs font-mono font-bold text-primary">
                      ₹{rec.targetSalesPriceINR.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="success" className="text-xs font-mono font-bold">
                        {rec.grossMarginPercent}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MeshShell>
  );
}
