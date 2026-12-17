"use client";

import { InventoryStore } from "./inventory-store";
import { SyncEngine } from "./sync-engine";

export interface BomLineItem {
  id: string;
  level: 1 | 2;
  partCode: string;
  description: string;
  materialGrade: string;
  qtyPerUnit: number;
  unit: string;
  scrapFactorPercent: number;
}

export interface ProductBom {
  id: string;
  productCode: string;
  productName: string;
  revision: string;
  lines: BomLineItem[];
}

export interface MaterialReservation {
  id: string;
  workOrderNumber: string;
  productCode: string;
  batchQty: number;
  reservedAt: string;
  status: "reserved" | "shortage";
  shortages: string[];
  allocatedLots: { partCode: string; lotNumber: string; qtyReserved: number; unit: string }[];
}

const BOM_STORAGE_KEY = "mesh_bom_store_v1";

const initialBoms: ProductBom[] = [
  {
    id: "bom-01",
    productCode: "PSI-CM-TI-01",
    productName: "3D Cranial Titanium Mesh (PSI)",
    revision: "Rev C",
    lines: [
      { id: "bl-1", level: 1, partCode: "TI-6AL4V-ELI-BLK", description: "Ti-6Al-4V ELI Forged Billet", materialGrade: "Titanium Ti-6Al-4V ELI", qtyPerUnit: 0.45, unit: "kg", scrapFactorPercent: 12 },
      { id: "bl-2", level: 2, partCode: "MICRO-SCR-15", description: "1.5mm Self-Tapping Cranial Screw", materialGrade: "Titanium Ti-6Al-4V ELI", qtyPerUnit: 8, unit: "pcs", scrapFactorPercent: 5 },
      { id: "bl-3", level: 2, partCode: "TYVEK-POUCH-DBL", description: "ISO Class 7 Double Tyvek Sterile Pouch", materialGrade: "Medical Tyvek 1073B", qtyPerUnit: 1, unit: "pcs", scrapFactorPercent: 2 },
    ],
  },
  {
    id: "bom-02",
    productCode: "PED-TI-6545",
    productName: "Polyaxial Spinal Pedicle Screw 6.5x45mm",
    revision: "Rev B",
    lines: [
      { id: "bl-4", level: 1, partCode: "TI-BAR-12MM", description: "Ti-6Al-4V ELI Precision Ground Bar 12mm", materialGrade: "Titanium Ti-6Al-4V ELI", qtyPerUnit: 0.18, unit: "kg", scrapFactorPercent: 8 },
      { id: "bl-5", level: 2, partCode: "TULIP-HEAD-ASM", description: "Polyaxial Tulip Head Sub-Assembly", materialGrade: "Titanium Ti-6Al-4V ELI", qtyPerUnit: 1, unit: "pcs", scrapFactorPercent: 4 },
    ],
  },
  {
    id: "bom-03",
    productCode: "CERV-PEEK-12",
    productName: "Cervical Interbody PEEK Cage 12mm",
    revision: "Rev A",
    lines: [
      { id: "bl-6", level: 1, partCode: "PEEK-OPT-ROD", description: "PEEK-OPTIMA Natural Rod 20mm", materialGrade: "PEEK-OPTIMA", qtyPerUnit: 0.08, unit: "kg", scrapFactorPercent: 10 },
      { id: "bl-7", level: 2, partCode: "TA-MARKER-PIN", description: "Tantalum Radiopaque Marker Pin", materialGrade: "Tantalum ASTM F560", qtyPerUnit: 4, unit: "pcs", scrapFactorPercent: 5 },
    ],
  },
];

type Listener = () => void;

class BomStoreService {
  private boms: ProductBom[] = [];
  private reservations: MaterialReservation[] = [];
  private listeners: Set<Listener> = new Set();
  private initialized = false;

  private init() {
    if (this.initialized) return;
    this.initialized = true;
    if (typeof window === "undefined") {
      this.boms = [...initialBoms];
      return;
    }
    try {
      const saved = localStorage.getItem(BOM_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.boms = parsed.boms || [...initialBoms];
        this.reservations = parsed.reservations || [];
      } else {
        this.boms = [...initialBoms];
      }
    } catch {
      this.boms = [...initialBoms];
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        BOM_STORAGE_KEY,
        JSON.stringify({ boms: this.boms, reservations: this.reservations })
      );
    } catch (err) {
      console.error("Failed to persist BOM store:", err);
    }
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: Listener): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getBoms(): ProductBom[] {
    this.init();
    return [...this.boms];
  }

  public getReservations(): MaterialReservation[] {
    this.init();
    return [...this.reservations];
  }

  public reserveForWorkOrder(
    productCode: string,
    workOrderNumber: string,
    batchQty: number
  ): MaterialReservation {
    this.init();
    const bom = this.boms.find((b) => b.productCode === productCode) || this.boms[0];
    const lots = InventoryStore.getMaterialLots().filter((l) => l.status === "active");

    const shortages: string[] = [];
    const allocatedLots: MaterialReservation["allocatedLots"] = [];

    bom.lines.forEach((line) => {
      const reqQty = Number(
        (line.qtyPerUnit * batchQty * (1 + line.scrapFactorPercent / 100)).toFixed(2)
      );
      const matchingLot = lots.find((l) =>
        (l.grade || l.materialName).toLowerCase().includes(line.materialGrade.toLowerCase().split(" ")[0])
      );
      if (!matchingLot || matchingLot.qtyRemaining < reqQty) {
        shortages.push(`${line.partCode} (need ${reqQty} ${line.unit})`);
      } else {
        allocatedLots.push({
          partCode: line.partCode,
          lotNumber: matchingLot.lotNumber,
          qtyReserved: reqQty,
          unit: line.unit,
        });
      }
    });

    const reservation: MaterialReservation = {
      id: `res-${Date.now().toString().slice(-4)}`,
      workOrderNumber,
      productCode: bom.productCode,
      batchQty,
      reservedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      status: shortages.length > 0 ? "shortage" : "reserved",
      shortages,
      allocatedLots,
    };

    this.reservations = [reservation, ...this.reservations];
    this.persist();
    SyncEngine.enqueueOrPush("bom_reservations", "insert", reservation);
    this.notify();
    return reservation;
  }
}

export const BomStore = new BomStoreService();
