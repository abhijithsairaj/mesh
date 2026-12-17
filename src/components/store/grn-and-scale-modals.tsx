"use client";

import { useState } from "react";
import { X, Scale, Plus, CheckCircle2, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InventoryStore } from "@/lib/inventory-store";

interface NewGrnModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NewGrnModal({ isOpen, onClose }: NewGrnModalProps) {
  const [materialName, setMaterialName] = useState("Titanium Ti-6Al-4V ELI (ASTM F136)");
  const [heatNumber, setHeatNumber] = useState(`HEAT-CP-${Math.floor(10000 + Math.random() * 90000)}`);
  const [dimensions, setDimensions] = useState("Dia 12.0 mm x 3000 mm Round Bar");
  const [qtyReceived, setQtyReceived] = useState(25);
  const [supplier, setSupplier] = useState("Carpenter Technology Medical");
  const [storageBin, setStorageBin] = useState("Quarantine Bay Q-01");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lotNumber = `LOT-TI-26-${Math.floor(100 + Math.random() * 900)}`;

    InventoryStore.addMaterialLot({
      lotNumber,
      materialName,
      materialType: "titanium",
      heatNumber,
      dimensions,
      qtyReceived,
      qtyRemaining: qtyReceived,
      unit: "bars",
      storageBin,
      receivedDate: new Date().toISOString().slice(0, 10),
      supplier,
      millCountry: "USA / Pennsylvania",
      status: "quarantine",
      composition: {
        titanium: 89.5,
        aluminum: 6.1,
        vanadium: 4.0,
        iron: 0.15,
        oxygen: 0.11,
        carbon: 0.02,
        nitrogen: 0.01,
        hydrogen: 0.003,
      },
      tensileStrengthMpa: 920,
      yieldStrengthMpa: 845,
      elongationPercent: 14.5,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Plus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-foreground">Goods Receipt Note (GRN) Intake</h3>
              <p className="text-[11px] text-muted-foreground">Inward Medical Raw Material Lot into Quarantine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-muted-foreground">Material Name & Spec</label>
            <Input
              value={materialName}
              onChange={(e) => setMaterialName(e.target.value)}
              className="h-8 text-xs bg-background"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Heat / Mill Certificate #</label>
              <Input
                value={heatNumber}
                onChange={(e) => setHeatNumber(e.target.value)}
                className="h-8 text-xs font-mono bg-background"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Bar Dimensions</label>
              <Input
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className="h-8 text-xs bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Quantity Received (Bars)</label>
              <Input
                type="number"
                min={1}
                value={qtyReceived}
                onChange={(e) => setQtyReceived(Number(e.target.value))}
                className="h-8 text-xs font-mono bg-background"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-muted-foreground">Certified Supplier</label>
              <Input
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="h-8 text-xs bg-background"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[11px]">
            New intake lots are automatically quarantined under ISO 13485 Clause 7.4 until MTC spectrometry and positive material identification (PMI) are completed.
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="text-xs font-semibold active:scale-[0.97]">
              Inward Lot to Quarantine
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface TareScaleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TareScaleModal({ isOpen, onClose }: TareScaleModalProps) {
  const [grossKg, setGrossKg] = useState(48.65);
  const [tareKg, setTareKg] = useState(6.20);
  const [barWeightGrams, setBarWeightGrams] = useState(840);

  if (!isOpen) return null;

  const netKg = Math.max(0, grossKg - tareKg);
  const estimatedBars = Math.round((netKg * 1000) / barWeightGrams);

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Scale className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-foreground">Digital Bar Stock Tare Scale</h3>
              <p className="text-[11px] text-muted-foreground">Industrial RS-232 Calibrated Scale Bridge</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-7 w-7 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-2xl bg-muted/30 border border-border text-center space-y-1 font-mono">
            <span className="text-[10px] text-muted-foreground block uppercase font-sans font-bold">
              Net Material Mass
            </span>
            <div className="text-3xl font-extrabold text-foreground tabular-nums">
              {netKg.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">kg</span>
            </div>
            <div className="text-emerald-600 text-xs font-semibold font-sans">
              ≈ {estimatedBars} Full Length Bars Remaining
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="p-3 rounded-xl border border-border bg-card">
              <span className="text-[10px] text-muted-foreground block font-sans">Gross Scale Weight</span>
              <span className="font-bold text-foreground text-sm">{grossKg.toFixed(2)} kg</span>
            </div>
            <div className="p-3 rounded-xl border border-border bg-card">
              <span className="text-[10px] text-muted-foreground block font-sans">Pallet Tare Weight</span>
              <span className="font-bold text-foreground text-sm">{tareKg.toFixed(2)} kg</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-muted/20 border border-border space-y-1.5">
            <span className="text-[11px] font-semibold text-foreground">Calibrated Scale Telemetry</span>
            <div className="text-[11px] text-muted-foreground flex justify-between">
              <span>Mettler Toledo IND570:</span>
              <span className="text-emerald-600 font-medium">Online (COM3 / 9600 baud)</span>
            </div>
            <div className="text-[11px] text-muted-foreground flex justify-between">
              <span>Calibration Expiry:</span>
              <span>2027-04-10 (CAL-SC-09)</span>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-border">
          <Button variant="ghost" size="sm" onClick={() => setTareKg(grossKg)} className="text-xs">
            Zero / Re-Tare Scale
          </Button>
          <Button size="sm" onClick={onClose} className="text-xs active:scale-[0.97]">
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
