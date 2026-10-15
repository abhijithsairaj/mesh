"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initialNCRRecords } from "@/lib/mock-data";
import { NCRRecord } from "@/types/mesh";
import {
  AlertTriangle,
  Plus,
  ShieldAlert,
  CheckCircle2,
  FileText,
  RotateCcw,
} from "lucide-react";

export default function NcrBoardPage() {
  const [ncrs] = useState<NCRRecord[]>(initialNCRRecords);

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Non-Conformance Reports (NCR) & Quarantine Board
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Defect Classification, Material Quarantine, Scrap / Rework Routing & CAPA Corrective Action Logs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" className="gap-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white">
              <Plus className="h-3.5 w-3.5" /> Raise New NCR
            </Button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Active Open NCRs</CardDescription>
              <CardTitle className="text-xl font-bold text-amber-600">0 Open</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">All NCRs currently resolved</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Resolved & Closed NCRs</CardDescription>
              <CardTitle className="text-xl font-bold text-emerald-600">1 Closed</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">PEEK Thermal Deviation Corrected</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Scrap Rate MTD</CardDescription>
              <CardTitle className="text-xl font-bold text-foreground">0.8%</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-emerald-600 font-medium">Within 1.5% Target Threshold</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">CAPA Corrective Actions</CardDescription>
              <CardTitle className="text-xl font-bold text-blue-600">1 Validated</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Feed rate adjusted on Doosan CNC</p>
            </CardContent>
          </Card>
        </div>

        {/* NCR Records Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Non-Conformance Log & Dispositions</CardTitle>
            <CardDescription className="text-xs">
              Any deviation in medical implant manufacturing requires a formal root cause analysis and corrective action.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>NCR #</TableHead>
                  <TableHead>Runcard</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Defect Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Disposition</TableHead>
                  <TableHead>Inspector</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ncrs.map((ncr) => (
                  <TableRow key={ncr.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {ncr.ncrNumber}
                    </TableCell>
                    <TableCell className="text-xs font-mono">{ncr.runcardId}</TableCell>
                    <TableCell className="text-xs font-medium">{ncr.productName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {ncr.defectCategory}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs max-w-sm">
                      <div>{ncr.description}</div>
                      {ncr.correctiveAction && (
                        <div className="text-[10px] text-emerald-600 mt-1 font-medium">
                          <strong>CAPA:</strong> {ncr.correctiveAction}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-xs font-bold text-destructive">
                      {ncr.affectedQty} pcs
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          ncr.disposition === "scrap"
                            ? "destructive"
                            : ncr.disposition === "rework"
                            ? "warning"
                            : "outline"
                        }
                        className="text-[10px] uppercase font-bold"
                      >
                        {ncr.disposition}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{ncr.inspectorName}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="xs" className="gap-1 text-xs">
                        <FileText className="h-3.5 w-3.5" /> Full CAPA Dossier
                      </Button>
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
