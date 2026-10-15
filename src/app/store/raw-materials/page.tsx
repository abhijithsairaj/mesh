"use client";

import { useState } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialMaterialLots } from "@/lib/mock-data";
import { RawMaterialLot } from "@/types/mesh";
import {
  Warehouse,
  FileCheck2,
  AlertTriangle,
  Plus,
  Search,
  CheckCircle2,
  FileText,
  Scale,
  ArrowUpRight,
} from "lucide-react";

export default function RawMaterialsStorePage() {
  const [lots, setLots] = useState<RawMaterialLot[]>(initialMaterialLots);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedMtcLot, setSelectedMtcLot] = useState<RawMaterialLot | null>(null);

  const filteredLots = lots.filter((lot) => {
    const matchesFilter = filter === "all" || lot.status === filter;
    const matchesSearch =
      lot.lotNumber.toLowerCase().includes(search.toLowerCase()) ||
      lot.materialName.toLowerCase().includes(search.toLowerCase()) ||
      lot.heatNumber.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleReleaseQuarantine = (lotId: string) => {
    setLots((prev) =>
      prev.map((lot) =>
        lot.id === lotId
          ? {
              ...lot,
              status: "active",
              storageBin: "Rack B-01 (Released to Active)",
              qcApprovedBy: "Dr. K. Swaminathan (QA Head) - Approved Just Now",
            }
          : lot
      )
    );
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Warehouse className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Raw Material Store & Lot Management
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Medical-Grade Titanium (Gr 23 ELI), PEEK-OPTIMA & SS 316LVM. Mill Test Certificates (MTC) & Quarantine Tracking.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Scale className="h-3.5 w-3.5" /> Bar Stock Tare Scale
            </Button>
            <Button size="sm" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> New GRN Material Intake
            </Button>
          </div>
        </div>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Active Certified Lots</CardDescription>
              <CardTitle className="text-xl font-bold">
                {lots.filter((l) => l.status === "active").length} Lots
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Certified for Implant Manufacturing</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs flex items-center justify-between">
                <span>Quarantine on Receipt</span>
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              </CardDescription>
              <CardTitle className="text-xl font-bold text-amber-600">
                {lots.filter((l) => l.status === "quarantine").length} In Hold
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">Requires QC Spectrometry Sign-off</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">Titanium Gr 23 ELI Stock</CardDescription>
              <CardTitle className="text-xl font-bold">112 Bars</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-emerald-600 font-medium">Safe Level (Par: 50)</p>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardHeader className="pb-1">
              <CardDescription className="text-xs">MTC Document Verification</CardDescription>
              <CardTitle className="text-xl font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" /> 100% Verified
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-muted-foreground">ISO 13485 Clause 7.4 Compliant</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Bar & Search */}
        <Card>
          <CardHeader className="pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search lot, heat #, or material..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 text-xs h-8"
                />
              </div>
              <div className="flex items-center gap-1 bg-muted p-0.5 rounded-lg text-xs">
                {["all", "active", "quarantine"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                      filter === tab ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-xs text-muted-foreground">
              Showing {filteredLots.length} material lots
            </span>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lot Number</TableHead>
                  <TableHead>Material & Grade</TableHead>
                  <TableHead>Heat / Mill #</TableHead>
                  <TableHead>Dimensions</TableHead>
                  <TableHead>Stock (Remaining / Received)</TableHead>
                  <TableHead>Storage Bin</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>MTC Vault</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLots.map((lot) => (
                  <TableRow key={lot.id}>
                    <TableCell className="font-semibold text-xs font-mono">
                      {lot.lotNumber}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-medium">{lot.materialName}</div>
                      <div className="text-[10px] text-muted-foreground">{lot.supplier}</div>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {lot.heatNumber}
                    </TableCell>
                    <TableCell className="text-xs">{lot.dimensions}</TableCell>
                    <TableCell className="text-xs">
                      <span className="font-bold">{lot.qtyRemaining}</span> / {lot.qtyReceived} {lot.unit}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{lot.storageBin}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          lot.status === "active"
                            ? "success"
                            : lot.status === "quarantine"
                            ? "warning"
                            : "outline"
                        }
                      >
                        {lot.status === "quarantine" ? "Quarantine Hold" : "Active Stock"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => setSelectedMtcLot(lot)}
                        className="gap-1 text-xs text-primary hover:text-primary"
                      >
                        <FileText className="h-3.5 w-3.5" /> View MTC
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      {lot.status === "quarantine" ? (
                        <Button
                          variant="default"
                          size="xs"
                          onClick={() => handleReleaseQuarantine(lot.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1 text-[11px]"
                        >
                          <CheckCircle2 className="h-3 w-3" /> QC Release
                        </Button>
                      ) : (
                        <Button variant="secondary" size="xs" className="gap-1 text-[11px]">
                          Issue to Work Order
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* MTC Modal Preview */}
        {selectedMtcLot && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <Card className="max-w-xl w-full border-border shadow-xl">
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <FileCheck2 className="h-4 w-4 text-emerald-600" />
                      Mill Test Certificate (MTC)
                    </CardTitle>
                    <CardDescription className="text-xs font-mono mt-0.5">
                      Heat No: {selectedMtcLot.heatNumber} | Lot: {selectedMtcLot.lotNumber}
                    </CardDescription>
                  </div>
                  <Badge variant="success">ISO 13485 Verified</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-4 text-xs">
                <div className="grid grid-cols-2 gap-3 p-3 bg-muted/40 rounded-lg">
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-bold">Material Grade</span>
                    <span className="font-semibold">{selectedMtcLot.grade}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-bold">Manufacturer / Mill</span>
                    <span className="font-semibold">{selectedMtcLot.supplier}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-bold">Standard Specification</span>
                    <span className="font-semibold">ASTM F136 / ISO 5832-3 (Surgical Implants)</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-bold">Tensile Strength (UTS)</span>
                    <span className="font-semibold">935 MPa (Min Required: 860 MPa)</span>
                  </div>
                </div>

                <div className="border border-border rounded-lg p-3 space-y-2">
                  <div className="font-semibold text-[11px] uppercase text-muted-foreground">Chemical Composition Check (%)</div>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="p-1.5 bg-background rounded border border-border">
                      <div className="text-[10px] text-muted-foreground">Al</div>
                      <div className="font-bold">6.12%</div>
                    </div>
                    <div className="p-1.5 bg-background rounded border border-border">
                      <div className="text-[10px] text-muted-foreground">V</div>
                      <div className="font-bold">4.02%</div>
                    </div>
                    <div className="p-1.5 bg-background rounded border border-border">
                      <div className="text-[10px] text-muted-foreground">Fe</div>
                      <div className="font-bold">0.14%</div>
                    </div>
                    <div className="p-1.5 bg-background rounded border border-border">
                      <div className="text-[10px] text-muted-foreground">O (Oxygen)</div>
                      <div className="font-bold">0.11% (ELI)</div>
                    </div>
                  </div>
                </div>

                <div className="text-muted-foreground text-[11px]">
                  Verified by: <span className="font-semibold text-foreground">{selectedMtcLot.qcApprovedBy || "Pending Sign-off"}</span>
                </div>
              </CardContent>
              <div className="p-3 border-t border-border flex justify-end gap-2 bg-muted/20">
                <Button variant="outline" size="sm" onClick={() => setSelectedMtcLot(null)}>
                  Close
                </Button>
                <Button size="sm" className="gap-1 text-xs">
                  Download Full PDF Certificate <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </MeshShell>
  );
}
