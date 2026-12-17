"use client";

import { useState, useEffect } from "react";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BomStore, MaterialReservation, ProductBom } from "@/lib/bom-store";
import { Layers, PackageCheck, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function BomPage() {
  const [boms, setBoms] = useState<ProductBom[]>([]);
  const [reservations, setReservations] = useState<MaterialReservation[]>([]);
  const [workOrderNo, setWorkOrderNo] = useState("WO-2026-104");
  const [batchQty, setBatchQty] = useState(10);

  useEffect(() => {
    setBoms(BomStore.getBoms());
    setReservations(BomStore.getReservations());
    return BomStore.subscribe(() => {
      setBoms(BomStore.getBoms());
      setReservations(BomStore.getReservations());
    });
  }, []);

  const handleReserve = (productCode: string) => {
    BomStore.reserveForWorkOrder(productCode, workOrderNo || `WO-${Date.now().toString().slice(-4)}`, Math.max(1, batchQty));
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-[1600px] mx-auto pb-8 text-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Layers className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
                Multi-Level BOM &amp; Material Reservation
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Bill of Materials explosion with scrap factors, live raw-lot allocation, and shortage detection before CNC dispatch.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Input
              value={workOrderNo}
              onChange={(e) => setWorkOrderNo(e.target.value)}
              placeholder="Work Order #"
              className="h-8 w-36 text-xs font-mono"
            />
            <Input
              type="number"
              min={1}
              value={batchQty}
              onChange={(e) => setBatchQty(Number(e.target.value) || 1)}
              className="h-8 w-20 text-xs font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {boms.map((bom) => (
            <Card key={bom.id} className="bg-card/85 border-border/80 shadow-xs">
              <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className="font-mono text-[10px]">{bom.productCode}</Badge>
                      <Badge variant="outline" className="text-[10px]">{bom.revision}</Badge>
                    </div>
                    <CardTitle className="text-sm font-bold mt-1">{bom.productName}</CardTitle>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleReserve(bom.productCode)}
                    className="h-8 text-xs gap-1.5 active:scale-[0.97]"
                  >
                    <PackageCheck className="h-3.5 w-3.5" /> Reserve for {batchQty} pcs
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2">
                {bom.lines.map((line) => (
                  <div
                    key={line.id}
                    className={`p-2.5 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between gap-2 ${
                      line.level === 2 ? "ml-4" : ""
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-foreground flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[9px] font-mono">L{line.level}</Badge>
                        <span>{line.partCode}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground">{line.description}</div>
                    </div>
                    <div className="text-right font-mono text-[11px]">
                      <div className="font-bold text-foreground">
                        {line.qtyPerUnit} {line.unit}/unit
                      </div>
                      <div className="text-[10px] text-muted-foreground">+{line.scrapFactorPercent}% scrap</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-card/85 border-border/80">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-bold">Recent Material Reservations</CardTitle>
            <CardDescription className="text-[11px]">
              Allocated lots and detected shortages pushed to SyncEngine
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {reservations.length === 0 ? (
              <p className="text-muted-foreground text-xs py-4 text-center">
                No reservations yet. Click &ldquo;Reserve&rdquo; on any BOM above.
              </p>
            ) : (
              reservations.map((res) => (
                <div
                  key={res.id}
                  className="p-3 rounded-xl bg-muted/40 border border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold">
                      {res.status === "reserved" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                      )}
                      <span>{res.workOrderNumber}</span>
                      <Badge variant="outline" className="font-mono text-[10px]">{res.productCode}</Badge>
                      <span className="text-muted-foreground font-normal">({res.batchQty} pcs)</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1">
                      {res.allocatedLots.length > 0 &&
                        `Allocated: ${res.allocatedLots.map((a) => `${a.partCode} -> ${a.lotNumber} (${a.qtyReserved} ${a.unit})`).join("; ")}`}
                      {res.shortages.length > 0 && ` | Shortages: ${res.shortages.join(", ")}`}
                    </div>
                  </div>
                  <Badge variant={res.status === "reserved" ? "default" : "destructive"} className="text-[10px] uppercase">
                    {res.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </MeshShell>
  );
}
