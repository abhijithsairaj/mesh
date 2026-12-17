"use client";

import { OperatorStore } from "./operator-store";
import { LeaveStore } from "./leave-store";
import { MeshStore } from "./mesh-store";
import { SyncEngine } from "./sync-engine";
import { TerminalOperator } from "@/types/mesh-terminal";

export interface ShiftRosterAllocation {
  id: string;
  operatorId: string;
  operatorName: string;
  badgeId: string;
  shift: "Shift 1 (07:00 - 15:30)" | "Shift 2 (15:30 - 00:00)" | "Shift 3 (00:00 - 07:00)";
  stationId: string;
  stationCode: string;
  stationName: string;
  date: string;
  isOnLeave?: boolean;
}

export interface LineClearanceItem {
  id: string;
  stationCode: string;
  requirement: string;
  checked: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
}

const ROSTER_KEY = "mesh_supervisor_roster_v1";
const CLEARANCE_KEY = "mesh_supervisor_clearance_v1";

const DEFAULT_LINE_CLEARANCE: LineClearanceItem[] = [
  {
    id: "lc-1",
    stationCode: "M-05 (Star Swiss)",
    requirement: "Swarf pan emptied; titanium chips segregated from stainless; guide bush lubricated.",
    checked: true,
    verifiedBy: "G. Venkatesh",
    verifiedAt: "07:15",
  },
  {
    id: "lc-2",
    stationCode: "M-07 (5-Axis VMC)",
    requirement: "Coolant concentration verified at 9.5% Brix via optical refractometer; way-lube primed.",
    checked: true,
    verifiedBy: "G. Venkatesh",
    verifiedAt: "07:20",
  },
  {
    id: "lc-3",
    stationCode: "M-08 (Wire EDM)",
    requirement: "De-ionized water resistivity verified (> 14 MΩ·cm); brass wire spool tension calibrated.",
    checked: true,
    verifiedBy: "G. Venkatesh",
    verifiedAt: "07:25",
  },
  {
    id: "lc-4",
    stationCode: "B-01 (Laser Marking)",
    requirement: "All prior lot tags removed from bench; focal height verified for 3D cranial titanium mesh.",
    checked: true,
    verifiedBy: "G. Venkatesh",
    verifiedAt: "07:30",
  },
  {
    id: "lc-5",
    stationCode: "C-01 (Cleanroom)",
    requirement: "Pass-through hatch UV cycle completed; particle count within ISO Class 7 limits (< 352,000/m³).",
    checked: false,
  },
];

type Listener = () => void;

class SupervisorStoreService {
  private roster: ShiftRosterAllocation[] = [];
  private lineClearance: LineClearanceItem[] = [];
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
      const savedRoster = localStorage.getItem(ROSTER_KEY);
      if (savedRoster) {
        this.roster = JSON.parse(savedRoster);
      } else {
        this.generateDefaultRoster();
      }

      const savedClearance = localStorage.getItem(CLEARANCE_KEY);
      if (savedClearance) {
        this.lineClearance = JSON.parse(savedClearance);
      } else {
        this.lineClearance = [...DEFAULT_LINE_CLEARANCE];
      }
    } catch {
      this.generateDefaultRoster();
      this.lineClearance = [...DEFAULT_LINE_CLEARANCE];
    }
  }

  private generateDefaultRoster() {
    const operators = OperatorStore.getOperators();
    const machines = MeshStore.getMachines();
    const today = new Date().toISOString().split("T")[0];

    this.roster = [
      {
        id: "rost-1",
        operatorId: operators[0]?.id || "op-1",
        operatorName: operators[0]?.name || "Arun Nair",
        badgeId: operators[0]?.badgeId || "EMP-001",
        shift: "Shift 1 (07:00 - 15:30)",
        stationId: machines[4]?.id || "m-07",
        stationCode: machines[4]?.code || "M-07",
        stationName: machines[4]?.name || "Hermle C42 5-Axis VMC",
        date: today,
      },
      {
        id: "rost-2",
        operatorId: operators[1]?.id || "op-2",
        operatorName: operators[1]?.name || "K. Anand",
        badgeId: operators[1]?.badgeId || "EMP-002",
        shift: "Shift 1 (07:00 - 15:30)",
        stationId: machines[0]?.id || "m-05",
        stationCode: machines[0]?.code || "M-05",
        stationName: machines[0]?.name || "Star SR-20J Swiss CNC",
        date: today,
      },
      {
        id: "rost-3",
        operatorId: operators[2]?.id || "op-3",
        operatorName: operators[2]?.name || "M. Faisal",
        badgeId: operators[2]?.badgeId || "EMP-003",
        shift: "Shift 1 (07:00 - 15:30)",
        stationId: machines[5]?.id || "m-08",
        stationCode: machines[5]?.code || "M-08",
        stationName: machines[5]?.name || "Makino U3 Wire EDM",
        date: today,
      },
      {
        id: "rost-4",
        operatorId: operators[4]?.id || "op-5",
        operatorName: operators[4]?.name || "S. Murugan",
        badgeId: operators[4]?.badgeId || "EMP-005",
        shift: "Shift 1 (07:00 - 15:30)",
        stationId: machines[1]?.id || "m-02",
        stationCode: machines[1]?.code || "M-02",
        stationName: machines[1]?.name || "Geedee Weiler Lathe",
        date: today,
      },
    ];
  }

  private persist() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(ROSTER_KEY, JSON.stringify(this.roster));
      localStorage.setItem(CLEARANCE_KEY, JSON.stringify(this.lineClearance));
    } catch (err) {
      console.error("Failed to persist supervisor records:", err);
    }
  }

  public getRoster(): ShiftRosterAllocation[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    // Cross check with LeaveStore
    const leaves = LeaveStore.getRequests();
    return this.roster.map((r) => {
      const hasLeave = leaves.some(
        (l) =>
          l.operatorName.toLowerCase() === r.operatorName.toLowerCase() &&
          l.status === "approved"
      );
      return { ...r, isOnLeave: hasLeave };
    });
  }

  public updateRosterAllocation(
    operatorId: string,
    stationId: string,
    shift: ShiftRosterAllocation["shift"]
  ): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const machines = MeshStore.getMachines();
    const operators = OperatorStore.getOperators();

    const targetOp = operators.find((o: TerminalOperator) => o.id === operatorId);
    const targetMachine = machines.find((m) => m.id === stationId);
    if (!targetOp || !targetMachine) return;

    const existingIdx = this.roster.findIndex((r) => r.operatorId === operatorId);
    const newEntry: ShiftRosterAllocation = {
      id: existingIdx >= 0 ? this.roster[existingIdx].id : `rost-${Date.now()}`,
      operatorId: targetOp.id,
      operatorName: targetOp.name,
      badgeId: targetOp.badgeId,
      shift,
      stationId: targetMachine.id,
      stationCode: targetMachine.code,
      stationName: targetMachine.name,
      date: new Date().toISOString().split("T")[0],
    };

    if (existingIdx >= 0) {
      this.roster[existingIdx] = newEntry;
    } else {
      this.roster.push(newEntry);
    }

    // Sync boundMachines on OperatorStore so operator panel is instantly bound
    const currentBound = targetOp.boundMachines || [];
    if (!currentBound.includes(targetMachine.id)) {
      targetOp.boundMachines = [targetMachine.id, ...currentBound];
    }

    this.persist();
    SyncEngine.enqueueOrPush("shift_roster", "update", newEntry);
    this.notify();
  }

  public getLineClearance(): LineClearanceItem[] {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    return [...this.lineClearance];
  }

  public toggleLineClearance(id: string, supervisorName = "Shift Supervisor"): void {
    if (typeof window !== "undefined" && !this.initialized) this.init();
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    this.lineClearance = this.lineClearance.map((item) =>
      item.id === id
        ? {
            ...item,
            checked: !item.checked,
            verifiedBy: !item.checked ? supervisorName : undefined,
            verifiedAt: !item.checked ? nowStr : undefined,
          }
        : item
    );

    this.persist();
    SyncEngine.enqueueOrPush("line_clearance", "update", { id });
    this.notify();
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
        console.error("SupervisorStore listener error:", err);
      }
    });
  }
}

export const SupervisorStore = new SupervisorStoreService();
