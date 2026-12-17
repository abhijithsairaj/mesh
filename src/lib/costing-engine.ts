"use client";

import { JobCostingRecord } from "@/types/mesh";
import { MeshStore } from "./mesh-store";
import { initialJobCostingRecords } from "./mock-data";

type Listener = () => void;

class CostingEngineService {
  private records: JobCostingRecord[] = [];
  private listeners: Set<Listener> = new Set();
  private initialized = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.init();
    }
  }

  private init() {
    if (this.initialized) return;
    this.initialized = true;
    this.recompute();

    MeshStore.subscribe(() => {
      this.recompute();
    });
  }

  private recompute() {
    const meshState = MeshStore.getState();
    const runcards = meshState.runcards || [];
    const ncrs = meshState.ncrs || [];

    // Base mock records as starting baseline
    const baseRecords = [...initialJobCostingRecords];

    // For any runcard that has active or scrap state, derive dynamic adjustments
    this.records = baseRecords.map((rec) => {
      const relatedRuncard = runcards.find((rc: any) => rc.id === rec.runcardId);
      const relatedNcrs = ncrs.filter((n: any) => n.runcardId === rec.runcardId);
      const totalNcrScrapQty = relatedNcrs.reduce((sum: number, n: any) => sum + (n.affectedQty || n.quantityAffected || 0), 0);

      // Add scrap penalty if NCRs exist for this runcard
      const dynamicScrapOverhead = rec.scrapOverheadCostINR + totalNcrScrapQty * 4500;
      const totalManufacturingCostINR =
        rec.rawMaterialCostINR +
        rec.machineRunCostINR +
        rec.finishingCostINR +
        rec.packagingCostINR +
        dynamicScrapOverhead;

      const costPerUnitINR = Math.round(totalManufacturingCostINR / (rec.batchQty || 1));
      const grossMarginPercent = Number(
        (
          ((rec.targetSalesPriceINR - totalManufacturingCostINR) /
            (rec.targetSalesPriceINR || 1)) *
          100
        ).toFixed(1)
      );

      const status =
        relatedRuncard?.currentStage === "dispatch_delivery"
          ? ("actual_closed" as const)
          : ("estimated" as const);

      return {
        ...rec,
        scrapOverheadCostINR: dynamicScrapOverhead,
        totalManufacturingCostINR,
        costPerUnitINR,
        grossMarginPercent,
        status,
      };
    });

    this.notify();
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getJobCostingRecords(): JobCostingRecord[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    if (this.records.length === 0) {
      this.recompute();
    }
    return this.records;
  }

  public getSummaryMetrics() {
    const recs = this.getJobCostingRecords();
    const totalWipValuation = recs.reduce((sum, r) => sum + r.totalManufacturingCostINR, 0);
    const avgGrossMargin =
      recs.length > 0
        ? Number((recs.reduce((sum, r) => sum + r.grossMarginPercent, 0) / recs.length).toFixed(1))
        : 58.4;
    const activeJobsCount = recs.filter((r) => r.status === "estimated").length;
    const closedJobsCount = recs.filter((r) => r.status === "actual_closed").length;

    return {
      totalWipValuation,
      avgGrossMargin,
      activeJobsCount,
      closedJobsCount,
    };
  }

  public exportCostLedgerCsv(): string {
    const recs = this.getJobCostingRecords();
    const rows = [
      [
        "Runcard ID",
        "Work Order",
        "Product Name",
        "Batch Qty",
        "Raw Material (INR)",
        "Machine Run (INR)",
        "Finishing (INR)",
        "Packaging (INR)",
        "Scrap Overhead (INR)",
        "Total Mfg Cost (INR)",
        "Unit Cost (INR)",
        "Target Sales Price (INR)",
        "Gross Margin %",
        "Status",
      ],
    ];

    recs.forEach((r) => {
      rows.push([
        r.runcardId,
        r.workOrderNumber,
        r.productName,
        String(r.batchQty),
        String(r.rawMaterialCostINR),
        String(r.machineRunCostINR),
        String(r.finishingCostINR),
        String(r.packagingCostINR),
        String(r.scrapOverheadCostINR),
        String(r.totalManufacturingCostINR),
        String(r.costPerUnitINR),
        String(r.targetSalesPriceINR),
        String(r.grossMarginPercent),
        r.status,
      ]);
    });

    return rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
  }
}

export const CostingEngine = new CostingEngineService();
