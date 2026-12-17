"use client";

import { MeshStore } from "./mesh-store";
import { SyncEngine } from "./sync-engine";
import { CleaningBatch } from "@/types/mesh";
import { initialCleaningBatches } from "./mock-data";

export interface DeburringRecord {
  runcardId: string;
  operatorName: string;
  magnificationChecked: boolean;
  burrsRemoved: boolean;
  surfaceRaMicrons: number;
  signedOff: boolean;
  signedOffAt?: string;
  signedOffBy?: string;
}

export interface CleaningRecord {
  runcardId: string;
  bathTempC: number;
  ultrasonicFrequencyKhz: number;
  rinseConductivityUs: number;
  degreased: boolean;
  signedOff: boolean;
  signedOffAt?: string;
  signedOffBy?: string;
}

export interface BuffingRecord {
  runcardId: string;
  mirrorFinishRa: number;
  ultrasonicDegreased: boolean;
  signedOff: boolean;
  signedOffAt?: string;
  signedOffBy?: string;
}

export interface LaserMarkingRecord {
  runcardId: string;
  gs1DataMatrixUdi: string;
  laserPowerWatts: number;
  opticalScanGrade: "A" | "B" | "C";
  signedOff: boolean;
  signedOffAt?: string;
  signedOffBy?: string;
}

export interface CleanroomLog {
  id: string;
  timestamp: string;
  particles05um: number; // ISO Class 7 limit: < 352,000
  particles50um: number; // ISO Class 7 limit: < 2,930
  tempC: number;
  rhPercent: number;
  pressurePa: number;
  loggedBy: string;
  excursion: boolean;
  notes?: string;
}

const STORAGE_KEY = "mesh_operations_store_v1";

type Listener = () => void;

class OperationsStoreService {
  private deburringLogs: Record<string, DeburringRecord> = {};
  private cleaningLogs: Record<string, CleaningRecord> = {};
  private buffingLogs: Record<string, BuffingRecord> = {};
  private laserLogs: Record<string, LaserMarkingRecord> = {};
  private cleanroomLogs: CleanroomLog[] = [];
  private cleaningBatches: CleaningBatch[] = [];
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

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.deburringLogs = parsed.deburringLogs || {};
        this.cleaningLogs = parsed.cleaningLogs || {};
        this.buffingLogs = parsed.buffingLogs || {};
        this.laserLogs = parsed.laserLogs || {};
        this.cleanroomLogs = parsed.cleanroomLogs || this.defaultCleanroomLogs();
        this.cleaningBatches = parsed.cleaningBatches || [...initialCleaningBatches];
      } else {
        this.cleanroomLogs = this.defaultCleanroomLogs();
        this.cleaningBatches = [...initialCleaningBatches];
      }
    } catch {
      this.cleanroomLogs = this.defaultCleanroomLogs();
      this.cleaningBatches = [...initialCleaningBatches];
    }
  }

  private defaultCleanroomLogs(): CleanroomLog[] {
    return [
      {
        id: "cr-1",
        timestamp: "2026-10-15 08:00",
        particles05um: 142500,
        particles50um: 820,
        tempC: 20.8,
        rhPercent: 48.2,
        pressurePa: 22.5,
        loggedBy: "Sneha Patel",
        excursion: false,
      },
      {
        id: "cr-2",
        timestamp: "2026-10-15 12:00",
        particles05um: 188000,
        particles50um: 1140,
        tempC: 21.2,
        rhPercent: 49.5,
        pressurePa: 21.8,
        loggedBy: "Sneha Patel",
        excursion: false,
      },
    ];
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          deburringLogs: this.deburringLogs,
          cleaningLogs: this.cleaningLogs,
          buffingLogs: this.buffingLogs,
          laserLogs: this.laserLogs,
          cleanroomLogs: this.cleanroomLogs,
          cleaningBatches: this.cleaningBatches,
        })
      );
    } catch (err) {
      console.error("Failed to persist operations store:", err);
    }
  }

  // DEBURRING
  public getDeburring(runcardId: string): DeburringRecord {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return (
      this.deburringLogs[runcardId] || {
        runcardId,
        operatorName: "Precision Bench Lead",
        magnificationChecked: true,
        burrsRemoved: true,
        surfaceRaMicrons: 0.8,
        signedOff: false,
      }
    );
  }

  public signOffDeburring(runcardId: string, operatorName: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);
    this.deburringLogs[runcardId] = {
      runcardId,
      operatorName,
      magnificationChecked: true,
      burrsRemoved: true,
      surfaceRaMicrons: 0.8,
      signedOff: true,
      signedOffAt: nowStr,
      signedOffBy: operatorName,
    };
    this.persist();

    // Advance runcard stage in MeshStore
    MeshStore.advanceRuncardStage(runcardId, "ultrasonic_cleaning");
    SyncEngine.enqueueOrPush("deburring_logs", "update", this.deburringLogs[runcardId]);
    this.notify();
  }

  // CLEANING
  public getCleaning(runcardId: string): CleaningRecord {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return (
      this.cleaningLogs[runcardId] || {
        runcardId,
        bathTempC: 58.5,
        ultrasonicFrequencyKhz: 40,
        rinseConductivityUs: 0.9,
        degreased: true,
        signedOff: false,
      }
    );
  }

  public signOffCleaning(runcardId: string, operatorName: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);
    this.cleaningLogs[runcardId] = {
      runcardId,
      bathTempC: 58.5,
      ultrasonicFrequencyKhz: 40,
      rinseConductivityUs: 0.9,
      degreased: true,
      signedOff: true,
      signedOffAt: nowStr,
      signedOffBy: operatorName,
    };
    this.persist();

    MeshStore.advanceRuncardStage(runcardId, "buffing_polishing");
    SyncEngine.enqueueOrPush("cleaning_logs", "update", this.cleaningLogs[runcardId]);
    this.notify();
  }

  // BUFFING
  public getBuffing(runcardId: string): BuffingRecord {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return (
      this.buffingLogs[runcardId] || {
        runcardId,
        mirrorFinishRa: 0.18,
        ultrasonicDegreased: true,
        signedOff: false,
      }
    );
  }

  public signOffBuffing(runcardId: string, operatorName: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);
    this.buffingLogs[runcardId] = {
      runcardId,
      mirrorFinishRa: 0.18,
      ultrasonicDegreased: true,
      signedOff: true,
      signedOffAt: nowStr,
      signedOffBy: operatorName,
    };
    this.persist();

    MeshStore.advanceRuncardStage(runcardId, "laser_marking");
    SyncEngine.enqueueOrPush("buffing_logs", "update", this.buffingLogs[runcardId]);
    this.notify();
  }

  // LASER MARKING
  public getLaserMarking(runcardId: string): LaserMarkingRecord {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return (
      this.laserLogs[runcardId] || {
        runcardId,
        gs1DataMatrixUdi: `(01)08901234901287(21)${runcardId}`,
        laserPowerWatts: 20,
        opticalScanGrade: "A",
        signedOff: false,
      }
    );
  }

  public signOffLaserMarking(runcardId: string, operatorName: string): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toISOString().replace("T", " ").slice(0, 16);
    this.laserLogs[runcardId] = {
      runcardId,
      gs1DataMatrixUdi: `(01)08901234901287(21)${runcardId}`,
      laserPowerWatts: 20,
      opticalScanGrade: "A",
      signedOff: true,
      signedOffAt: nowStr,
      signedOffBy: operatorName,
    };
    this.persist();

    MeshStore.advanceRuncardStage(runcardId, "cleanroom_packing");
    SyncEngine.enqueueOrPush("laser_logs", "update", this.laserLogs[runcardId]);
    this.notify();
  }

  // CLEANING BATCHES
  public getCleaningBatches(): CleaningBatch[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return [...this.cleaningBatches];
  }

  public addCleaningBatch(batch: CleaningBatch): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.cleaningBatches = [batch, ...this.cleaningBatches];
    this.persist();
    SyncEngine.enqueueOrPush("cleaning_batches", "insert", batch);
    this.notify();
  }

  // CLEANROOM
  public getCleanroomLogs(): CleanroomLog[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return [...this.cleanroomLogs];
  }

  public addCleanroomReading(log: Omit<CleanroomLog, "id" | "timestamp" | "excursion">): CleanroomLog {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const isExcursion =
      log.particles05um > 352000 ||
      log.particles50um > 2930 ||
      log.pressurePa < 15;

    const newLog: CleanroomLog = {
      ...log,
      id: `cr-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      excursion: isExcursion,
    };

    this.cleanroomLogs = [newLog, ...this.cleanroomLogs];
    this.persist();
    SyncEngine.enqueueOrPush("cleanroom_logs", "insert", newLog);
    this.notify();
    return newLog;
  }

  public subscribe(listener: Listener): () => void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error("OperationsStore listener error:", err);
      }
    });
  }
}

export const OperationsStore = new OperationsStoreService();
