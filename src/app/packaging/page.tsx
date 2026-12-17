"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { MeshShell } from "@/components/layout/mesh-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ESignatureModal } from "@/components/kiosk/e-signature-modal";
import { ElectronicSignatureRecord } from "@/types/mesh-terminal";
import { MeshStore } from "@/lib/mesh-store";
import { LogisticsStore } from "@/lib/logistics-store";
import { useCompanyProfile } from "@/lib/company-profile-store";
import { RunCard } from "@/types/mesh";
import {
  PackageCheck,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Thermometer,
  Gauge,
  Clock,
  Sparkles,
  ArrowRight,
  Fingerprint,
} from "lucide-react";

export default function CleanroomPackagingPage() {
  const companyProfile = useCompanyProfile();
  const [runCards, setRunCards] = useState<RunCard[]>([]);
  const [selectedRuncardId, setSelectedRuncardId] = useState("RC-2026-001");
  const [isPacked, setIsPacked] = useState(false);
  const [labelPrinted, setLabelPrinted] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [signatureRecord, setSignatureRecord] = useState<ElectronicSignatureRecord | null>(null);

  useEffect(() => {
    setRunCards(MeshStore.getRunCards());
    const unsub = MeshStore.subscribe(() => {
      setRunCards(MeshStore.getRunCards());
    });
    return unsub;
  }, []);

  const activeRuncard = runCards.find((r) => r.id === selectedRuncardId) || {
    id: selectedRuncardId,
    productName: "3D Cranial Titanium Mesh",
    currentStage: "cleanroom_packing",
  };

  const handleSignatureSuccess = (sig: ElectronicSignatureRecord) => {
    setIsPacked(true);
    setSignatureRecord(sig);

    MeshStore.advanceRunCardStage(selectedRuncardId, "dispatch_delivery");

    // Automatically create consignment dispatch record in LogisticsStore
    LogisticsStore.addOrder({
      surgeOrderId: `SURGE-REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      runcardId: selectedRuncardId,
      hospitalName: "AIIMS Neuro Center, New Delhi",
      recipientDoctor: "Dr. Anita (Neuro Surgery)",
      productName: activeRuncard.productName,
      courierPartner: "BlueDart Critical Care Medical",
      trackingNumber: `BD-MED-${Math.floor(1000000 + Math.random() * 9000000)}`,
      status: "ready_to_dispatch",
    });
  };

  return (
    <MeshShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <PackageCheck className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Cleanroom Packaging & Sterile Barrier Sealing
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              ISO Class 7 Cleanroom Double-Tyvek Pouching, Heat-Seal Validation & UDI Thermal Label Printing.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-medium">Active Lot:</span>
              <select
                value={selectedRuncardId}
                onChange={(e) => {
                  setSelectedRuncardId(e.target.value);
                  setIsPacked(false);
                  setSignatureRecord(null);
                }}
                className="bg-muted/40 border border-border rounded-md px-2 py-1 text-xs font-mono font-medium text-foreground outline-none focus:ring-1 focus:ring-primary"
              >
                {runCards.map((rc) => (
                  <option key={rc.id} value={rc.id}>
                    {rc.id} - {rc.productName}
                  </option>
                ))}
              </select>
            </div>
            <Badge variant="success" className="px-3 py-1 text-xs">
              Cleanroom Ambient: Class 7 Certified (21°C / 42% RH)
            </Badge>
          </div>
        </div>

        {/* Packaging Workflow Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sealer Controller */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-primary" />
                Rotary Band Heat Sealer Parameters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4 text-xs">
              <div className="p-3 bg-muted/40 rounded-lg space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Sealing Temperature:</span>
                  <span className="font-bold text-foreground">182°C (Spec: 180°C ± 5°C)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Sealing Pressure:</span>
                  <span className="font-bold text-foreground">3.4 bar (Spec: 3.2 - 3.6 bar)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Conveyor Speed:</span>
                  <span className="font-bold text-foreground">5.0 m/min</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Seal Width:</span>
                  <span className="font-bold text-emerald-600">12.0 mm (Full Integrity)</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-semibold text-[11px] uppercase text-muted-foreground">
                  Sterile Barrier Checklist ({selectedRuncardId})
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>Inner medical Tyvek pouch sealed without channels or wrinkles</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>EtO / Gamma Chemical indicator strip inserted and active</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" defaultChecked className="rounded text-primary" />
                  <span>Outer protective pouch heat-sealed and batch-coded</span>
                </label>
              </div>

              {isPacked ? (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Cleanroom Packaging Cryptographically Signed</span>
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground space-y-0.5">
                    <div>Signer: <strong className="text-foreground">{signatureRecord?.signerName || "Cleanroom Lead"}</strong></div>
                    <div className="truncate">SHA-256: {signatureRecord?.hash || "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"}</div>
                  </div>
                  <Link href="/dispatch" className="block pt-1">
                    <Button size="xs" className="w-full gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white active:scale-[0.97]">
                      Proceed to Dispatch & Consignment <ArrowRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <Button
                  className="w-full text-xs h-9 font-semibold gap-1.5 active:scale-[0.97]"
                  onClick={() => setShowSignModal(true)}
                >
                  <Fingerprint className="h-4 w-4" />
                  Sign & Complete Packaging (21 CFR Part 11)
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Thermal Label (ZPL) Live Preview */}
          <Card className="lg:col-span-2 border-border flex flex-col justify-between">
            <CardHeader className="pb-3 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold flex items-center gap-2">
                    <Printer className="h-4 w-4 text-primary" />
                    UDI Pouch & Carton Label (ZPL Simulation)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Zebra ZD621 300DPI Thermal Transfer Printer (IP: 192.168.1.140)
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs">
                  GS1-128 & 2D DataMatrix
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="pt-4 flex flex-col items-center justify-center">
              {/* Realistic Medical Sterile Label Box */}
              <div className="w-full max-w-md border-2 border-black bg-white text-black p-4 rounded shadow-sm font-sans space-y-3">
                <div className="flex justify-between items-start border-b border-black pb-2">
                  <div>
                    <div className="font-black text-sm tracking-tight uppercase">{companyProfile.companyName}</div>
                    <div className="text-[10px] text-gray-700">{activeRuncard.productName}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-bold border border-black px-1 uppercase">STERILE R</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div>
                    <span className="font-bold block">REF / Product Code:</span>
                    <span className="font-mono text-xs font-bold">PSI-CM-TI-01</span>
                  </div>
                  <div>
                    <span className="font-bold block">LOT Number:</span>
                    <span className="font-mono text-xs font-bold">LOT-TI-26-881</span>
                  </div>
                  <div>
                    <span className="font-bold block">Runcard ID:</span>
                    <span className="font-mono">{selectedRuncardId}</span>
                  </div>
                  <div>
                    <span className="font-bold block">Use By / Expiry:</span>
                    <span className="font-mono font-bold">2031-10-15</span>
                  </div>
                </div>

                <div className="border-t border-black pt-2 flex items-center justify-between">
                  <div>
                    <div className="text-[8px] font-mono tracking-tighter">
                      (01)08901234567890(17)311015(10)LOT-TI-26-881(21){selectedRuncardId}
                    </div>
                    {/* Simulated 1D Barcode */}
                    <div className="h-6 w-52 bg-repeat-x flex items-center gap-[2px] mt-1">
                      {Array.from({ length: 42 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-full ${i % 3 === 0 ? "w-[2px] bg-black" : "w-[1px] bg-black"}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Simulated 2D DataMatrix */}
                  <div className="w-12 h-12 border border-black p-1 grid grid-cols-4 gap-0.5">
                    {Array.from({ length: 16 }).map((_, i) => (
                      <div
                        key={i}
                        className={i % 2 === 0 || i % 5 === 0 ? "bg-black" : "bg-transparent"}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>

            <div className="p-3 border-t border-border bg-muted/20 flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Operator: Cleanroom Team Lead</span>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs"
                onClick={() => setLabelPrinted(true)}
              >
                <Printer className="h-3.5 w-3.5" />
                {labelPrinted ? "Label Spooled to Zebra Printer" : "Print UDI Label"}
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* 21 CFR Part 11 E-Signature Gate for Packaging */}
      <ESignatureModal
        isOpen={showSignModal}
        onClose={() => setShowSignModal(false)}
        onSigned={handleSignatureSuccess}
        title={`Sterile Barrier Packaging Authorization (${selectedRuncardId})`}
        meaning="Quality Release"
        runcardId={selectedRuncardId}
        stepName="Cleanroom Double-Tyvek Heat-Sealing"
      />
    </MeshShell>
  );
}
