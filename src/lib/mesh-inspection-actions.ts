"use client";

// MESH INSPECTION & ELECTRONIC SIGNATURE DELEGATE
// Extracted to keep mesh-store.ts under the 500-line modularity threshold (User Rule 5)
// ISO 13485:2016 Clause 7.5.8 & FDA 21 CFR Part 11 Electronic Signature Compliance

import { InspectionLog, NCRRecord } from "@/types/mesh";
import { ElectronicSignatureRecord } from "@/types/mesh-terminal";
import { SyncEngine } from "./sync-engine";
import { createElectronicSignature } from "./audit-signature";

export interface InspectionStoreContext {
  getState: () => {
    inspectionLogs: InspectionLog[];
    auditSignatures: ElectronicSignatureRecord[];
    ncrs: NCRRecord[];
    [key: string]: any;
  };
  saveState: (nextState: any) => void;
  raiseNCR: (
    runcardId: string,
    defectCategory: NCRRecord["defectCategory"],
    description: string,
    disposition: NCRRecord["disposition"],
    affectedQty: number,
    inspectorName: string
  ) => NCRRecord;
}

export function handleRecordInspection(
  ctx: InspectionStoreContext,
  log: InspectionLog,
  autoLaunchNcr: boolean = false
): { log: InspectionLog; autoCreatedNcr?: NCRRecord } {
  let autoCreatedNcr: NCRRecord | undefined;

  if (!log.isPass && autoLaunchNcr) {
    autoCreatedNcr = ctx.raiseNCR(
      log.runcardId,
      "dimensional",
      `Automatic Quarantine: Feature "${log.dimensionName}" measured ${log.actualMeasured} mm vs Nominal ${log.targetNominal} mm (Tol: ±${log.upperTolerance} mm). Instrument: ${log.instrumentUsed}`,
      "quarantine",
      1,
      log.inspectorName
    );
  }

  const state = ctx.getState();
  ctx.saveState({
    ...state,
    inspectionLogs: [log, ...state.inspectionLogs],
  });

  SyncEngine.enqueueOrPush("inspection_logs", "insert", {
    id: log.id,
    runcard_id: log.runcardId,
    step_id: log.stepName,
    inspector_id: log.inspectorName,
    target_dimension: log.targetNominal,
    upper_limit: log.upperTolerance,
    lower_limit: log.lowerTolerance,
    actual_recorded_value: log.actualMeasured,
    is_pass: log.isPass,
    unit: log.instrumentUsed,
    note: log.dimensionName,
  });

  return { log, autoCreatedNcr };
}

export function handleRecordSignature(
  ctx: InspectionStoreContext,
  signerName: string,
  signerRole: string,
  badgeId: string,
  meaning: ElectronicSignatureRecord["meaning"],
  runcardId?: string,
  stepName?: string,
  computedHash?: string
): ElectronicSignatureRecord {
  const record = createElectronicSignature(
    signerName,
    signerRole,
    badgeId,
    meaning,
    runcardId,
    stepName,
    computedHash
  );

  const state = ctx.getState();
  ctx.saveState({
    ...state,
    auditSignatures: [record, ...state.auditSignatures],
  });

  SyncEngine.enqueueOrPush("audit_logs", "insert", {
    record_id: record.id,
    table_name: runcardId ? "runcards" : "electronic_signatures",
    action: "INSERT",
    new_data: record,
    user_agent: typeof navigator !== "undefined" ? navigator.userAgent : "Mesh Kiosk",
  });

  return record;
}
