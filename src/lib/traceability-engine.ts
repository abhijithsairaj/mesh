"use client";

import { InventoryStore } from "./inventory-store";
import { MeshStore } from "./mesh-store";
import { OperationsStore } from "./operations-store";
import { LogisticsStore } from "./logistics-store";
import { ClinicalStore } from "./clinical-store";

export interface TraceabilityGenealogy {
  runcardId: string;
  workOrderNumber: string;
  productName: string;
  productCode: string;
  currentStage: string;
  batchQty: number;
  materialLotNumber: string;
  materialGrade?: string;
  materialSupplier?: string;
  mtcNumber?: string;
  inspectionCount: number;
  failedInspections: number;
  ncrNumbers: string[];
  cleaningBatches: string[];
  laserUdiCode?: string;
  clinicalCaseNumber?: string;
  hospitalName?: string;
  dispatchTracking?: string;
  dispatchStatus?: string;
}

/**
 * Builds a unified forward & backward genealogy index across Material Lots, Runcards,
 * QC/NCRs, Finishing Batches, UDI Laser Logs, Clinical Cases, and Dispatch PODs.
 */
export function buildTraceabilityIndex(query = ""): TraceabilityGenealogy[] {
  const lots = InventoryStore.getMaterialLots();
  const runcards = MeshStore.getRuncards();
  const state = MeshStore.getState();
  const inspections = state.inspectionLogs || [];
  const ncrs = state.ncrs || [];
  const cleaningBatches = OperationsStore.getCleaningBatches();
  const dispatches = LogisticsStore.getOrders();
  const clinicalCases = ClinicalStore.getCases();

  const results: TraceabilityGenealogy[] = runcards.map((rc) => {
    const lot = lots.find(
      (l) => l.id === rc.materialLotId || l.lotNumber.toLowerCase() === rc.materialLotNumber.toLowerCase()
    );
    const rcInspections = inspections.filter((i) => i.runcardId === rc.id);
    const rcNcrs = ncrs.filter((n) => n.runcardId === rc.id);
    const rcBatches = cleaningBatches
      .filter((b) => b.runcardIds.includes(rc.id))
      .map((b) => `${b.batchCode} (${b.cleaningType})`);
    const laser = OperationsStore.getLaserMarking(rc.id);
    const dispatch = dispatches.find((d) => d.runcardId === rc.id);
    const clinical = clinicalCases.find((c) => c.linkedRuncardId === rc.id);

    return {
      runcardId: rc.id,
      workOrderNumber: rc.workOrderNumber,
      productName: rc.productName,
      productCode: rc.productCode,
      currentStage: rc.currentStage,
      batchQty: rc.batchQty,
      materialLotNumber: rc.materialLotNumber,
      materialGrade: lot?.grade,
      materialSupplier: lot?.supplier,
      mtcNumber: lot?.heatNumber,
      inspectionCount: rcInspections.length,
      failedInspections: rcInspections.filter((i) => !i.isPass).length,
      ncrNumbers: rcNcrs.map((n) => `${n.ncrNumber} (${n.disposition})`),
      cleaningBatches: rcBatches,
      laserUdiCode: laser?.gs1DataMatrixUdi || undefined,
      clinicalCaseNumber: clinical?.caseNumber,
      hospitalName: clinical?.hospitalName || dispatch?.hospitalName,
      dispatchTracking: dispatch?.trackingNumber,
      dispatchStatus: dispatch?.status,
    };
  });

  const q = query.trim().toLowerCase();
  if (!q) return results;

  return results.filter((item) =>
    [
      item.runcardId,
      item.workOrderNumber,
      item.productName,
      item.productCode,
      item.materialLotNumber,
      item.mtcNumber || "",
      item.laserUdiCode || "",
      item.hospitalName || "",
      item.dispatchTracking || "",
      ...item.ncrNumbers,
    ]
      .join(" ")
      .toLowerCase()
      .includes(q)
  );
}

export function exportRecallDossierCsv(records: TraceabilityGenealogy[]): string {
  const header = [
    "Runcard ID",
    "Work Order",
    "Product Code",
    "Product Name",
    "Material Lot",
    "Grade",
    "MTC Number",
    "QC Checks",
    "NCRs",
    "Cleaning Batches",
    "UDI String",
    "Hospital / Destination",
    "Dispatch Tracking",
  ];
  const rows = records.map((r) => [
    r.runcardId,
    r.workOrderNumber,
    r.productCode,
    r.productName,
    r.materialLotNumber,
    r.materialGrade || "",
    r.mtcNumber || "",
    `${r.inspectionCount} (${r.failedInspections} fail)`,
    r.ncrNumbers.join("; "),
    r.cleaningBatches.join("; "),
    r.laserUdiCode || "",
    r.hospitalName || "",
    r.dispatchTracking || "",
  ]);

  return [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}
