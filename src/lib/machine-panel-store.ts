"use client";

// MESH MACHINE PANEL REACTIVE STORE
// Local-First, White-Label Multi-Machine Production, Quality & OEE Store
// Re-engineered with Auto-Completion and Multi-Machine Support

import {
  MachineRunCard,
  ShiftProductionLog,
  ProductionIntervalEntry,
  DowntimeEntry,
  QualityCorrectionEntry,
  CapaReviewData,
  RunCardStatus,
} from "@/types/machine-panel";
import { parseTimeToken, parseTimeInterval } from "./time-slot-utils";
import { MeshStore } from "./mesh-store";
import { TimesheetStore } from "./timesheet-store";
import { initialMachineRunCards, createDefaultShiftLog } from "./machine-panel-mock-data";

export { initialMachineRunCards, createDefaultShiftLog };

const RUN_CARDS_STORAGE_KEY = "mesh_machine_runcards_v1";
const SHIFT_LOG_STORAGE_PREFIX = "mesh_machine_shift_log_v1_";

class MachinePanelStoreClass {
  private runCards: MachineRunCard[] = [];
  private shiftLogs: Map<string, ShiftProductionLog> = new Map();
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    try {
      const savedCards = localStorage.getItem(RUN_CARDS_STORAGE_KEY);
      if (savedCards) {
        this.runCards = JSON.parse(savedCards);
      } else {
        this.runCards = [...initialMachineRunCards];
      }
    } catch {
      this.runCards = [...initialMachineRunCards];
    }

    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === RUN_CARDS_STORAGE_KEY && e.newValue) {
          try {
            this.runCards = JSON.parse(e.newValue);
            this.notify();
          } catch {}
        }
      });
    }
  }

  private persistRunCards() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(RUN_CARDS_STORAGE_KEY, JSON.stringify(this.runCards));
    } catch {}
    this.notify();
  }

  private persistShiftLog(machineId: string) {
    if (typeof window === "undefined") return;
    const log = this.shiftLogs.get(machineId);
    if (!log) return;
    try {
      localStorage.setItem(`${SHIFT_LOG_STORAGE_PREFIX}${machineId}`, JSON.stringify(log));
    } catch {}
    this.notify();
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getRunCards(machineId: string): MachineRunCard[] {
    this.init();
    const cards = this.runCards.filter((c) => c.machineId === machineId);
    if (cards.length === 0) {
      const defaults = initialMachineRunCards.filter((c) => c.machineId === machineId);
      if (defaults.length > 0) {
        this.runCards = [...this.runCards, ...defaults];
        this.persistRunCards();
        return defaults;
      }
      const fallback: MachineRunCard = {
        id: `rc-panel-${machineId}-01`,
        runCardNo: `RC-${machineId.toUpperCase()}-001`,
        machineId,
        productName: "Standard Precision Component",
        partNumber: `PRT-${machineId.toUpperCase()}-01`,
        cycleTimeMinutes: 10.0,
        runCardQty: 50,
        previousShiftCompletedQty: 0,
        confirmedQty: 0,
        balanceQty: 50,
        status: "running",
        operatorName: "Machine Operator",
        createdAt: new Date().toISOString().substring(0, 10),
        updatedAt: new Date().toISOString().substring(0, 10),
      };
      this.runCards = [...this.runCards, fallback];
      this.persistRunCards();
      return [fallback];
    }
    return cards;
  }

  public getActiveRunCard(machineId: string): MachineRunCard | null {
    this.init();
    const cards = this.getRunCards(machineId);
    return cards.find((c) => c.status === "running") || cards.find((c) => c.status === "queued") || cards[0] || null;
  }

  public setActiveRunCard(machineId: string, runCardId: string): MachineRunCard | null {
    this.init();
    let updatedActive: MachineRunCard | null = null;

    this.runCards = this.runCards.map((c) => {
      if (c.machineId === machineId) {
        if (c.id === runCardId) {
          updatedActive = { ...c, status: "running", updatedAt: new Date().toISOString() };
          return updatedActive;
        } else if (c.status === "running") {
          return { ...c, status: "queued", updatedAt: new Date().toISOString() };
        }
      }
      return c;
    });

    this.persistRunCards();

    if (updatedActive) {
      MeshStore.setMachineStatus(machineId, "running");
    }

    return updatedActive;
  }

  public updateRunCardStatus(
    runCardId: string,
    status: RunCardStatus,
    holdReason?: string
  ): void {
    this.init();
    this.runCards = this.runCards.map((c) => {
      if (c.id === runCardId) {
        return {
          ...c,
          status,
          holdReason: status === "on_hold" ? holdReason || c.holdReason : undefined,
          updatedAt: new Date().toISOString(),
          ...(status === "completed" ? { completedAt: new Date().toISOString() } : {}),
        };
      }
      return c;
    });
    this.persistRunCards();
  }

  public addRunCard(card: Omit<MachineRunCard, "id" | "createdAt" | "updatedAt">): MachineRunCard {
    this.init();
    const newCard: MachineRunCard = {
      ...card,
      id: `rc-panel-${Date.now()}`,
      createdAt: new Date().toISOString().substring(0, 10),
      updatedAt: new Date().toISOString().substring(0, 10),
    };
    this.runCards = [newCard, ...this.runCards];
    this.persistRunCards();
    return newCard;
  }

  public getShiftLog(machineId: string): ShiftProductionLog {
    this.init();
    if (!this.shiftLogs.has(machineId)) {
      if (typeof window !== "undefined") {
        try {
          const saved = localStorage.getItem(`${SHIFT_LOG_STORAGE_PREFIX}${machineId}`);
          if (saved) {
            this.shiftLogs.set(machineId, JSON.parse(saved));
            return this.shiftLogs.get(machineId)!;
          }
        } catch {}
      }
      const def = createDefaultShiftLog(machineId);
      this.shiftLogs.set(machineId, def);
    }
    return this.shiftLogs.get(machineId)!;
  }

  public addProductionEntry(
    machineId: string,
    entry: Omit<ProductionIntervalEntry, "id" | "acceptedQty" | "shortfall">
  ): ProductionIntervalEntry {
    this.init();
    const log = this.getShiftLog(machineId);

    const acceptedQty = Math.max(0, entry.achievedQty - (entry.ncrQty || 0));
    const shortfall = Math.max(0, entry.targetQty - entry.achievedQty);

    const newEntry: ProductionIntervalEntry = {
      ...entry,
      id: `pe-${Date.now()}`,
      acceptedQty,
      shortfall,
    };

    log.entries = [...log.entries, newEntry];
    this.shiftLogs.set(machineId, log);
    this.persistShiftLog(machineId);

    // AUTO-COMPLETION LOGIC:
    // When balanceQty reaches 0 (or confirmedQty + previousShiftCompletedQty >= runCardQty),
    // mark runcard as completed, record completedTimeSlot and completedAt,
    // and promote the next queued runcard on this machine to running.
    let completedCard: MachineRunCard | null = null;
    this.runCards = this.runCards.map((c) => {
      if (c.runCardNo === entry.runCardNo) {
        const nextConfirmed = c.confirmedQty + acceptedQty;
        const nextBalance = Math.max(0, c.runCardQty - c.previousShiftCompletedQty - nextConfirmed);
        const isNowCompleted = nextBalance === 0;

        const updated: MachineRunCard = {
          ...c,
          confirmedQty: nextConfirmed,
          balanceQty: nextBalance,
          updatedAt: new Date().toISOString(),
          ...(isNowCompleted ? {
            status: "completed" as RunCardStatus,
            completedAt: new Date().toISOString(),
            completedTimeSlot: entry.timeSlot,
          } : {}),
        };

        if (isNowCompleted && c.status !== "completed") {
          completedCard = updated;
        }
        return updated;
      }
      return c;
    });

    if (completedCard) {
      const targetMachine = (completedCard as MachineRunCard).machineId || machineId;
      const queuedCard = this.runCards.find(
        (c) => c.machineId === targetMachine && c.status === "queued"
      );
      if (queuedCard) {
        this.runCards = this.runCards.map((c) => {
          if (c.id === queuedCard.id) {
            return {
              ...c,
              status: "running" as RunCardStatus,
              updatedAt: new Date().toISOString(),
            };
          }
          return c;
        });
        MeshStore.setMachineStatus(targetMachine, "running");
      } else {
        MeshStore.setMachineStatus(targetMachine, "idle");
      }
    }

    // Cross-module reactive sync: update MeshStore runcard progress, auto-raise NCR, & log operator timesheet hours
    MeshStore.syncRuncardProgress(entry.runCardNo, acceptedQty, entry.ncrQty || 0, Boolean(completedCard));
    const parsedSlot = parseTimeInterval(entry.timeSlot);
    const runHours = parsedSlot ? +(parsedSlot.durationMinutes / 60).toFixed(2) : 1.0;
    const stationCode = MeshStore.getMachines().find((m) => m.id === machineId)?.code || machineId;
    TimesheetStore.addRecord({
      id: `time-mp-${Date.now().toString().slice(-5)}`,
      operatorName: log.operatorName,
      badgeId: log.operatorBadgeId,
      stationCode,
      runcardId: entry.runCardNo,
      clockIn: parsedSlot ? parsedSlot.from.formattedColon : entry.timeSlot.split("-")[0]?.trim() || "09:00",
      clockOut: parsedSlot ? parsedSlot.to.formattedColon : entry.timeSlot.split("-")[1]?.trim() || "10:00",
      setupHours: 0,
      runHours,
      idleHours: 0,
      totalHours: runHours,
      activityType: "run",
    });

    if (entry.ncrQty > 0) {
      MeshStore.raiseNCR(
        entry.runCardNo,
        "dimensional",
        entry.remarks?.trim() || `Production interval ${entry.timeSlot} logged ${entry.ncrQty} rejected pc(s) on ${machineId}.`,
        "quarantine",
        entry.ncrQty,
        log.operatorName,
        entry.productName
      );
    }

    this.persistRunCards();
    return newEntry;
  }

  public deleteProductionEntry(machineId: string, entryId: string): void {
    this.init();
    const log = this.getShiftLog(machineId);
    const target = log.entries.find((e) => e.id === entryId);
    if (!target) return;

    log.entries = log.entries.filter((e) => e.id !== entryId);
    this.shiftLogs.set(machineId, log);
    this.persistShiftLog(machineId);

    this.runCards = this.runCards.map((c) => {
      if (c.runCardNo === target.runCardNo) {
        const nextConfirmed = Math.max(0, c.confirmedQty - target.acceptedQty);
        const nextBalance = Math.max(0, c.runCardQty - c.previousShiftCompletedQty - nextConfirmed);
        return {
          ...c,
          confirmedQty: nextConfirmed,
          balanceQty: nextBalance,
          status: c.status === "completed" && nextBalance > 0 ? ("running" as RunCardStatus) : c.status,
          updatedAt: new Date().toISOString(),
        };
      }
      return c;
    });
    this.persistRunCards();
  }

  public addDowntime(machineId: string, downtime: Omit<DowntimeEntry, "id">): DowntimeEntry {
    this.init();
    const log = this.getShiftLog(machineId);
    const newDowntime: DowntimeEntry = {
      ...downtime,
      id: `dt-${Date.now()}`,
    };
    log.downtimes = [...log.downtimes, newDowntime];
    this.shiftLogs.set(machineId, log);
    this.persistShiftLog(machineId);
    return newDowntime;
  }

  public addQualityCorrection(
    machineId: string,
    correction: Omit<QualityCorrectionEntry, "id" | "lossTimeMinutes">
  ): QualityCorrectionEntry {
    this.init();
    const log = this.getShiftLog(machineId);

    let lossTimeMinutes = 10;
    try {
      const rToken = parseTimeToken(correction.reportingTime);
      const cToken = parseTimeToken(correction.issueClosedTime);
      if (rToken && cToken) {
        let diff = cToken.totalMinutes - rToken.totalMinutes;
        if (diff <= 0 && cToken.hour < rToken.hour) diff += 24 * 60;
        lossTimeMinutes = diff > 0 ? diff : 10;
      }
    } catch {}

    const newRecord: QualityCorrectionEntry = {
      ...correction,
      id: `qc-${Date.now()}`,
      lossTimeMinutes,
    };

    log.qualityCorrections = [...log.qualityCorrections, newRecord];

    const existingDt = log.downtimes.find(
      (d) =>
        d.fromTime === correction.reportingTime &&
        d.category === "quality_issue" &&
        d.isAutoSyncedFromQuality
    );

    if (!existingDt) {
      log.downtimes.push({
        id: `dt-auto-${Date.now()}`,
        runCardNo: correction.runCardNo,
        productName: correction.productName,
        category: "quality_issue",
        fromTime: correction.reportingTime,
        toTime: correction.issueClosedTime,
        durationMinutes: lossTimeMinutes,
        remarks: `Auto-synced from Quality Correction: ${correction.qualityIssue.substring(0, 32)}...`,
        isAutoSyncedFromQuality: true,
      });
    }

    this.shiftLogs.set(machineId, log);
    this.persistShiftLog(machineId);
    return newRecord;
  }

  public updateCapa(machineId: string, capa: Partial<CapaReviewData>): void {
    this.init();
    const log = this.getShiftLog(machineId);
    log.capa = { ...log.capa, ...capa };
    this.shiftLogs.set(machineId, log);
    this.persistShiftLog(machineId);
  }
}

export const MachinePanelStore = new MachinePanelStoreClass();
