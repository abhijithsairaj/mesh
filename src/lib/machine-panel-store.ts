"use client";

// MESH MACHINE PANEL REACTIVE STORE
// Local-First, White-Label Multi-Machine Production, Quality & OEE Store
// Jayon Surgical Systems MES Enterprise Platform

import {
  MachineRunCard,
  ShiftProductionLog,
  ProductionIntervalEntry,
  DowntimeEntry,
  QualityCorrectionEntry,
  CapaReviewData,
  RunCardStatus,
} from "@/types/machine-panel";
import { parseTimeToken } from "./time-slot-utils";
import { MeshStore } from "./mesh-store";

const RUN_CARDS_STORAGE_KEY = "mesh_machine_runcards_v1";
const SHIFT_LOG_STORAGE_PREFIX = "mesh_machine_shift_log_v1_";

export const initialMachineRunCards: MachineRunCard[] = [
  {
    id: "rc-panel-01",
    runCardNo: "RC-2026-001",
    machineId: "m-05", // VMC-5AX-01
    productName: "Titanium Cranial PSI Plate (1.5mm Mesh)",
    partNumber: "PSI-CRN-TI-014",
    cycleTimeMinutes: 12.0,
    runCardQty: 25,
    previousShiftCompletedQty: 10,
    confirmedQty: 8,
    balanceQty: 7,
    status: "running",
    operatorName: "Arun Nair (EMP-001)",
    createdAt: "2026-11-24",
    updatedAt: "2026-11-24",
  },
  {
    id: "rc-panel-02",
    runCardNo: "RC-2026-002",
    machineId: "m-05",
    productName: "Spinal Pedicle Screw (Monoaxial 6.5x45mm)",
    partNumber: "SPI-PED-6545-TI",
    cycleTimeMinutes: 6.5,
    runCardQty: 80,
    previousShiftCompletedQty: 0,
    confirmedQty: 0,
    balanceQty: 80,
    status: "queued",
    operatorName: "Arun Nair (EMP-001)",
    createdAt: "2026-11-24",
    updatedAt: "2026-11-24",
  },
  {
    id: "rc-panel-03",
    runCardNo: "RC-2026-003",
    machineId: "m-05",
    productName: "Mandibular Recon Plate (2.4mm Lock)",
    partNumber: "CMF-MAN-REC-24",
    cycleTimeMinutes: 18.0,
    runCardQty: 15,
    previousShiftCompletedQty: 4,
    confirmedQty: 2,
    balanceQty: 9,
    status: "on_hold",
    holdReason: "Awaiting carbide 1.2mm ball-nose endmill from tool crib",
    operatorName: "Arun Nair (EMP-001)",
    createdAt: "2026-11-23",
    updatedAt: "2026-11-24",
  },
  {
    id: "rc-panel-04",
    runCardNo: "RC-2026-004",
    machineId: "m-05",
    productName: "Distal Radius Volar Plate (2.5mm Variable)",
    partNumber: "ORT-RAD-VOL-25",
    cycleTimeMinutes: 9.0,
    runCardQty: 40,
    previousShiftCompletedQty: 40,
    confirmedQty: 40,
    balanceQty: 0,
    status: "completed",
    operatorName: "Arun Nair (EMP-001)",
    createdAt: "2026-11-22",
    updatedAt: "2026-11-23",
  },
  // Machine m-07 (Star Swiss SR-20R) initial cards
  {
    id: "rc-panel-05",
    runCardNo: "RC-2026-005",
    machineId: "m-07",
    productName: "Cannulated Interference Screw 8x25mm",
    partNumber: "ACL-INT-825-TI",
    cycleTimeMinutes: 4.2,
    runCardQty: 120,
    previousShiftCompletedQty: 40,
    confirmedQty: 35,
    balanceQty: 45,
    status: "running",
    operatorName: "K. Anand (OP-001)",
    createdAt: "2026-11-24",
    updatedAt: "2026-11-24",
  },
];

export function createDefaultShiftLog(machineId: string): ShiftProductionLog {
  const activeCard =
    initialMachineRunCards.find((c) => c.machineId === machineId && c.status === "running") ||
    initialMachineRunCards[0];

  return {
    shiftDate: "2026-11-24",
    shiftNumber: "Shift 1",
    operatorName: "Arun Nair",
    operatorBadgeId: "EMP-001",
    plannedTimeMinutes: 480, // 8 Hours
    previousShiftCompletedQty: activeCard ? activeCard.previousShiftCompletedQty : 10,
    entries: [
      {
        id: "pe-01",
        timeSlot: "07:00 - 08:00",
        productName: activeCard.productName,
        runCardNo: activeCard.runCardNo,
        planQty: 5,
        cycleTime: activeCard.cycleTimeMinutes,
        targetQty: 5,
        achievedQty: 5,
        ncrQty: 0,
        acceptedQty: 5,
        shortfall: 0,
        remarks: "First-piece optical comparator dimensional verification passed",
      },
      {
        id: "pe-02",
        timeSlot: "08:00 - 09:00",
        productName: activeCard.productName,
        runCardNo: activeCard.runCardNo,
        planQty: 5,
        cycleTime: activeCard.cycleTimeMinutes,
        targetQty: 5,
        achievedQty: 4,
        ncrQty: 1,
        acceptedQty: 3,
        shortfall: 1,
        remarks: "1 pc quarantined: burr formation on posterior screw slot",
      },
    ],
    downtimes: [
      {
        id: "dt-01",
        runCardNo: activeCard.runCardNo,
        productName: activeCard.productName,
        category: "tea_break",
        fromTime: "08:30",
        toTime: "08:45",
        durationMinutes: 15,
        remarks: "Standard morning factory tea recess",
      },
      {
        id: "dt-02",
        runCardNo: activeCard.runCardNo,
        productName: activeCard.productName,
        category: "tool_change",
        fromTime: "08:50",
        toTime: "09:02",
        durationMinutes: 12,
        remarks: "Replaced 1.5mm carbide micro-endmill due to optical flank wear",
      },
    ],
    qualityCorrections: [
      {
        id: "qc-01",
        time: "08:45",
        productName: activeCard.productName,
        runCardNo: activeCard.runCardNo,
        qualityIssue: "Slot width reading 1.58mm vs upper limit 1.54mm (0.04mm oversize)",
        reportingTime: "08:45",
        issueClosedTime: "08:55",
        lossTimeMinutes: 10,
        qcSign: "Q.C. Lead (2026-11-24 08:52)",
        setterSign: "Setter Arun (2026-11-24 08:55)",
        remarks: "Adjusted tool wear offset D04 by -0.04mm. Next piece passed.",
      },
    ],
    capa: {
      reasonForQualityIssue: "Tool flank wear on contouring profile pass caused dimensional drift.",
      correctiveAction: "Adjusted radial wear offset D04 by -0.04mm and performed 100% dial gauge check.",
      preventiveAction: "Set tool life counter to alert operator after every 20 titanium parts.",
      reviewedBy: "M. Faisal (Lead Supervisor)",
      reviewedAt: "2026-11-24 09:30",
    },
  };
}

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
    return cards.length > 0 ? cards : this.runCards.filter((c) => c.machineId === "m-05");
  }

  public getActiveRunCard(machineId: string): MachineRunCard | null {
    this.init();
    const cards = this.getRunCards(machineId);
    return cards.find((c) => c.status === "running") || cards[0] || null;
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

    // Sync active runcard code to MeshStore machine telemetry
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

    // Auto-update confirmed and balance qty on the matching run card!
    this.runCards = this.runCards.map((c) => {
      if (c.runCardNo === entry.runCardNo) {
        const nextConfirmed = c.confirmedQty + acceptedQty;
        const nextBalance = Math.max(0, c.runCardQty - c.previousShiftCompletedQty - nextConfirmed);
        return {
          ...c,
          confirmedQty: nextConfirmed,
          balanceQty: nextBalance,
          updatedAt: new Date().toISOString(),
        };
      }
      return c;
    });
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

    // Rollback confirmed and balance qty on the matching run card
    this.runCards = this.runCards.map((c) => {
      if (c.runCardNo === target.runCardNo) {
        const nextConfirmed = Math.max(0, c.confirmedQty - target.acceptedQty);
        const nextBalance = Math.max(0, c.runCardQty - c.previousShiftCompletedQty - nextConfirmed);
        return { ...c, confirmedQty: nextConfirmed, balanceQty: nextBalance, updatedAt: new Date().toISOString() };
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

    // Calculate lossTimeMinutes from reportingTime and issueClosedTime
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

    // AUTO-SYNC RULE: Automatically feed lossTimeMinutes into the shift's quality_issue downtime bucket!
    // Check if an existing downtime already matches this time to prevent double-counting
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
