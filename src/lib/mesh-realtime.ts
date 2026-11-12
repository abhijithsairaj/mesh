"use client";

// MESH SUPABASE REALTIME CLIENT
// Tablet Floor Synchronization & Remote Event Broker
// Jayon Surgical Systems MES Enterprise Platform

import { supabase } from "./supabase";
import { SyncEngine } from "./sync-engine";
import { NCRRecord, InspectionLog } from "@/types/mesh";

export interface RealtimeStoreDelegate {
  applyRemoteMachineUpdate: (machineId: string, eventType: string) => void;
  applyRemoteNcrInsert: (ncr: NCRRecord) => void;
  applyRemoteInspectionInsert: (log: InspectionLog) => void;
}

export class MeshRealtime {
  private static isInitialized = false;
  private static channel: any = null;

  public static init(delegate: RealtimeStoreDelegate) {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;
    SyncEngine.init();

    try {
      this.channel = supabase
        .channel("mesh_floor_realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "machine_telemetry" },
          (payload) => {
            if (payload.new && (payload.new as any).machine_id) {
              const p = payload.new as any;
              delegate.applyRemoteMachineUpdate(p.machine_id, p.event_type);
            }
          }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "ncr_records" },
          (payload) => {
            if (payload.new) {
              const remoteNcr = payload.new as any;
              const ncr: NCRRecord = {
                id: remoteNcr.id,
                ncrNumber: remoteNcr.ncrNumber || remoteNcr.id,
                runcardId: remoteNcr.runcard_id || remoteNcr.runcardId || "RC-2026-001",
                productName: remoteNcr.productName || "Precision Surgical Implant",
                stageDetected: remoteNcr.stageDetected || "in_process_qc",
                defectCategory: remoteNcr.defect_code || remoteNcr.defectCategory || "dimensional",
                description: remoteNcr.note || remoteNcr.description || "Reported via shopfloor",
                affectedQty: remoteNcr.quantity_scrapped || remoteNcr.affectedQty || 1,
                disposition: remoteNcr.status || remoteNcr.disposition || "quarantine",
                inspectorName: remoteNcr.inspector_id || remoteNcr.inspectorName || "Floor Inspector",
                createdAt: remoteNcr.created_at?.slice(0, 10) || new Date().toISOString().slice(0, 10),
              };
              delegate.applyRemoteNcrInsert(ncr);
            }
          }
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "inspection_logs" },
          (payload) => {
            if (payload.new) {
              const remoteLog = payload.new as any;
              const log: InspectionLog = {
                id: remoteLog.id,
                runcardId: remoteLog.runcard_id || remoteLog.runcardId,
                stepName: remoteLog.step_id || remoteLog.stepName || "Dimensional Check",
                dimensionName: remoteLog.note || remoteLog.dimensionName || "Critical Dimension",
                targetNominal: remoteLog.target_dimension || remoteLog.targetNominal || 0,
                upperTolerance: remoteLog.upper_limit || remoteLog.upperTolerance || 0.05,
                lowerTolerance: remoteLog.lower_limit || remoteLog.lowerTolerance || -0.05,
                actualMeasured: remoteLog.actual_recorded_value || remoteLog.actualMeasured || 0,
                instrumentUsed: remoteLog.unit || remoteLog.instrumentUsed || "Calibrated Instrument",
                isPass: remoteLog.is_pass !== undefined ? remoteLog.is_pass : true,
                inspectorName: remoteLog.inspector_id || remoteLog.inspectorName || "QC Lead",
                recordedAt: remoteLog.recorded_at?.slice(0, 16) || new Date().toISOString().slice(0, 16),
              };
              delegate.applyRemoteInspectionInsert(log);
            }
          }
        )
        .subscribe((status) => {
          console.log(`[MeshRealtime] Channel status: ${status}`);
        });
    } catch (e) {
      console.warn("[MeshRealtime] Could not subscribe to Supabase Realtime:", e);
    }
  }
}
