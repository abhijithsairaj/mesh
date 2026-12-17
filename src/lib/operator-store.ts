"use client";

// MESH OPERATOR & AUTHENTICATION STORE
// Unified Roster, Kiosk PIN Authentication, and Archetype Scope Synchronizer
// Jayon Surgical Systems MES Enterprise Platform

import { TerminalOperator, Archetype } from "@/types/mesh-terminal";

export const defaultBaseOperators: TerminalOperator[] = [
  {
    id: "op-1",
    badgeId: "EMP-001",
    name: "Arun Nair",
    pin: "1234",
    role: "operator",
    boundMachines: ["VMC-5AX-01", "LATHE-GD02"],
    activeArchetypes: ["manufacturing"],
  },
  {
    id: "op-2",
    badgeId: "OP-001",
    name: "K. Anand",
    pin: "0000",
    role: "operator",
    boundMachines: ["SWISS-01"],
    activeArchetypes: ["manufacturing"],
  },
  {
    id: "op-3",
    badgeId: "SUP-001",
    name: "M. Faisal (Lead)",
    pin: "9999",
    role: "supervisor",
    boundMachines: ["WEDM-01", "SEDM-01"],
    activeArchetypes: ["manufacturing"],
  },
  {
    id: "op-mnt-01",
    badgeId: "MNT-001",
    name: "Suresh Verma (Maintenance Lead)",
    pin: "2222",
    role: "maintenance",
    boundMachines: ["VMC-5AX-01", "WEDM-01", "SWISS-01", "LATHE-GD02"],
    activeArchetypes: ["manufacturing"],
  },
  {
    id: "op-str-01",
    badgeId: "STR-001",
    name: "Rajesh Kumar (Tool Crib & Store)",
    pin: "3333",
    role: "store",
    boundMachines: [],
    activeArchetypes: ["manufacturing"],
  },
  {
    id: "op-admin-mfg",
    badgeId: "ADM-MFG",
    name: "Director Swaminathan (Plant Director)",
    pin: "1111",
    role: "admin",
    boundMachines: ["VMC-5AX-01", "WEDM-01", "LATHE-GD02", "SWISS-01"],
    activeArchetypes: ["manufacturing"], // Manufacturing/Production Only Admin
  },
  {
    id: "op-admin-all",
    badgeId: "ADM-GLOBAL",
    name: "Dr. Vikram Sethi (Executive Chairman)",
    pin: "8888",
    role: "admin",
    boundMachines: [],
    activeArchetypes: ["manufacturing", "services", "healthcare", "events", "apparel", "hospitality"], // All-Access Admin
  },
];

const ROSTER_STORAGE_KEY = "mesh_operators_roster_v2";
const ACTIVE_OPERATOR_KEY = "mesh_active_operator";
const ACTIVE_ARCHETYPES_KEY = "mesh_active_archetypes";

class OperatorStoreClass {
  private operators: TerminalOperator[] = [];
  private activeOperator: TerminalOperator | null = null;
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private init() {
    if (this.isInitialized || typeof window === "undefined") return;
    this.isInitialized = true;

    try {
      const savedRoster = localStorage.getItem(ROSTER_STORAGE_KEY);
      if (savedRoster) {
        const parsed = JSON.parse(savedRoster) as TerminalOperator[];
        // Merge saved dynamic operators with default base accounts, avoiding duplicates
        const dynamicOnly = parsed.filter((p) => !defaultBaseOperators.some((b) => b.id === p.id || b.badgeId === p.badgeId));
        this.operators = [...defaultBaseOperators, ...dynamicOnly];
      } else {
        this.operators = [...defaultBaseOperators];
      }
    } catch {
      this.operators = [...defaultBaseOperators];
    }

    // Load active operator
    try {
      const savedActive = localStorage.getItem(ACTIVE_OPERATOR_KEY);
      if (savedActive) {
        this.activeOperator = JSON.parse(savedActive);
      } else {
        // Default to Plant Admin (Manufacturing only)
        const def = this.sanitize(defaultBaseOperators[3]);
        this.activeOperator = def;
        localStorage.setItem(ACTIVE_OPERATOR_KEY, JSON.stringify(def));
        localStorage.setItem(ACTIVE_ARCHETYPES_KEY, JSON.stringify(def.activeArchetypes));
      }
    } catch {
      this.activeOperator = this.sanitize(defaultBaseOperators[3]);
    }

    // Strict clearance clamp: Plant Director ADM-MFG is strictly manufacturing-only
    if (this.activeOperator?.badgeId === "ADM-MFG") {
      this.activeOperator.activeArchetypes = ["manufacturing"];
      try {
        localStorage.setItem(ACTIVE_ARCHETYPES_KEY, JSON.stringify(["manufacturing"]));
      } catch {}
    }

    // Cross-tab synchronization
    window.addEventListener("storage", (e) => {
      if (e.key === ROSTER_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          const dynamicOnly = parsed.filter((p: TerminalOperator) => !defaultBaseOperators.some((b) => b.id === p.id || b.badgeId === p.badgeId));
          this.operators = [...defaultBaseOperators, ...dynamicOnly];
          this.notify();
        } catch {}
      } else if (e.key === ACTIVE_OPERATOR_KEY && e.newValue) {
        try {
          this.activeOperator = JSON.parse(e.newValue);
          this.notify();
        } catch {}
      }
    });
  }

  private persistRoster() {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(this.operators));
    } catch (e) {
      console.warn("Storage warning persisting operator roster:", e);
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public sanitize(op: TerminalOperator): TerminalOperator {
    const { pin: _pin, ...safe } = op;
    return safe as TerminalOperator;
  }

  public subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public getRoster(): TerminalOperator[] {
    this.init();
    return this.operators;
  }

  public getOperators(): TerminalOperator[] {
    return this.getRoster();
  }

  public getActiveOperator(): TerminalOperator {
    this.init();
    return this.activeOperator || this.sanitize(defaultBaseOperators[3]);
  }

  public getActiveArchetypes(): Archetype[] {
    this.init();
    if (this.activeOperator?.badgeId === "ADM-MFG") {
      return ["manufacturing"];
    }
    if (this.activeOperator?.activeArchetypes && this.activeOperator.activeArchetypes.length > 0) {
      return this.activeOperator.activeArchetypes;
    }
    return ["manufacturing"];
  }

  public verifyPin(enteredPin: string): TerminalOperator | null {
    this.init();
    const matched = this.operators.find((op) => op.pin === enteredPin);
    return matched || null;
  }

  public verifyCredentials(badgeIdOrId: string, enteredPin: string): TerminalOperator | null {
    this.init();
    const normalizedId = badgeIdOrId.trim().toLowerCase();
    if (!normalizedId || !enteredPin) return null;
    const matched = this.operators.find(
      (op) =>
        (op.badgeId.toLowerCase() === normalizedId || op.id.toLowerCase() === normalizedId) &&
        op.pin === enteredPin
    );
    return matched || null;
  }

  public setActiveOperator(op: TerminalOperator) {
    this.init();
    const safe = this.sanitize(op);

    const archetypes: Archetype[] =
      safe.badgeId === "ADM-MFG"
        ? ["manufacturing"]
        : safe.activeArchetypes && safe.activeArchetypes.length > 0
        ? safe.activeArchetypes
        : ["manufacturing"];

    safe.activeArchetypes = archetypes;
    this.activeOperator = safe;

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(ACTIVE_OPERATOR_KEY, JSON.stringify(safe));
        localStorage.setItem(ACTIVE_ARCHETYPES_KEY, JSON.stringify(archetypes));
      } catch (e) {
        console.warn("Storage warning saving active operator session:", e);
      }
      window.dispatchEvent(new CustomEvent("mesh-operator-changed", { detail: safe }));
      window.dispatchEvent(new CustomEvent("mesh-archetypes-changed", { detail: archetypes }));
    }

    this.notify();
  }

  public setCustomArchetypes(archetypes: Archetype[]): void {
    this.init();
    if (this.activeOperator?.badgeId === "ADM-MFG") {
      console.warn("ADM-MFG is restricted to manufacturing only. Switch to ADM-GLOBAL for multi-sector governance.");
      return;
    }
    const finalArch = archetypes.length > 0 ? archetypes : (["manufacturing"] as Archetype[]);
    if (this.activeOperator) {
      this.activeOperator.activeArchetypes = finalArch;
    }
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(ACTIVE_ARCHETYPES_KEY, JSON.stringify(finalArch));
        if (this.activeOperator) {
          localStorage.setItem(ACTIVE_OPERATOR_KEY, JSON.stringify(this.activeOperator));
        }
      } catch (e) {
        console.warn("Storage warning saving custom archetypes:", e);
      }
      window.dispatchEvent(new CustomEvent("mesh-archetypes-changed", { detail: finalArch }));
      if (this.activeOperator) {
        window.dispatchEvent(new CustomEvent("mesh-operator-changed", { detail: this.activeOperator }));
      }
    }
    this.notify();
  }

  public addOperator(newOp: TerminalOperator): TerminalOperator {
    this.init();
    // Validate uniqueness of badgeId
    const existingIdx = this.operators.findIndex((o) => o.badgeId.toLowerCase() === newOp.badgeId.toLowerCase());
    if (existingIdx >= 0) {
      this.operators[existingIdx] = newOp;
    } else {
      this.operators = [newOp, ...this.operators];
    }
    this.persistRoster();
    return newOp;
  }

  public updateOperator(id: string, partial: Partial<TerminalOperator>): void {
    this.init();
    this.operators = this.operators.map((op) => (op.id === id ? { ...op, ...partial } : op));
    this.persistRoster();
  }

  public deleteOperator(id: string): void {
    this.init();
    // Do not delete default base accounts
    if (defaultBaseOperators.some((b) => b.id === id)) return;
    this.operators = this.operators.filter((op) => op.id !== id);
    this.persistRoster();
  }
}

export const OperatorStore = new OperatorStoreClass();
