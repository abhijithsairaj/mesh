"use client";

import { Machine } from "@/types/mesh";
import { TerminalOperator } from "@/types/mesh-terminal";
import { MachineRunCard } from "@/types/machine-panel";
import { SafetyStore } from "./safety-store";
import { CompetencyStore } from "./competency-store";
import { InventoryStore } from "./inventory-store";
import { MeshStore } from "./mesh-store";

export type InterlockSeverity = "blocking" | "warning";

export interface PokaYokeCheck {
  id: string;
  category: "loto" | "competency" | "calibration" | "quality_hold";
  severity: InterlockSeverity;
  title: string;
  detail: string;
  actionHref: string;
  actionLabel: string;
}

export interface PokaYokeResult {
  canRun: boolean;
  blockingCount: number;
  warningCount: number;
  checks: PokaYokeCheck[];
}

/**
 * Evaluates cross-module Poka-Yoke safety, competency, calibration, and quality gates
 * before allowing an operator to start or run a machine / runcard.
 */
export function evaluateMachineInterlocks(
  machine: Machine,
  operator: TerminalOperator,
  activeRunCard?: MachineRunCard | null
): PokaYokeResult {
  const checks: PokaYokeCheck[] = [];

  // 1. LOTO Safety Lockout Check
  const activeLoto = SafetyStore.isMachineLocked(machine.id) || SafetyStore.isMachineLocked(machine.code);
  if (activeLoto) {
    checks.push({
      id: `loto-${activeLoto.id}`,
      category: "loto",
      severity: "blocking",
      title: `LOTO Active (${activeLoto.lockoutNumber})`,
      detail: `${machine.code} is isolated by ${activeLoto.installedBy}: ${activeLoto.reason}`,
      actionHref: "/safety/loto",
      actionLabel: "Release LOTO",
    });
  }

  // 2. ISO 13485 Operator Competency & Pending ECN/SOP Training Check
  const employees = CompetencyStore.getEmployees();
  const matchedEmp = employees.find(
    (e) =>
      e.id === operator.id ||
      e.name.toLowerCase().includes(operator.name.split(" ")[0].toLowerCase())
  );

  if (matchedEmp) {
    const expiredQuals = matchedEmp.qualifications.filter((q) => q.status === "expired");
    if (expiredQuals.length > 0) {
      checks.push({
        id: `comp-exp-${matchedEmp.id}`,
        category: "competency",
        severity: "blocking",
        title: `Expired Qualification (${expiredQuals[0].skill})`,
        detail: `${matchedEmp.name} has ${expiredQuals.length} expired ISO 13485 qualification(s) (expired ${expiredQuals[0].expiryDate}).`,
        actionHref: "/compliance/competency",
        actionLabel: "Renew Qualification",
      });
    }

    const pendingTrainings = (matchedEmp.pendingTrainings || []).filter((t) => !t.acknowledged);
    if (pendingTrainings.length > 0) {
      checks.push({
        id: `comp-trn-${matchedEmp.id}`,
        category: "competency",
        severity: "blocking",
        title: `Mandatory Training Pending (${pendingTrainings[0].documentRef})`,
        detail: `${matchedEmp.name} must acknowledge "${pendingTrainings[0].title}" before operating.`,
        actionHref: "/compliance/competency",
        actionLabel: "Acknowledge Training",
      });
    }
  }

  // 3. Tooling & Gauge Calibration Check
  const tools = InventoryStore.getToolItems();
  const todayStr = new Date().toISOString().slice(0, 10);
  const overdueGauges = tools.filter(
    (t) =>
      t.category === "measuring_gauge" &&
      (t.isCalibrated === false || (t.calibrationDue && t.calibrationDue < todayStr))
  );
  if (overdueGauges.length > 0) {
    checks.push({
      id: `cal-${overdueGauges[0].id}`,
      category: "calibration",
      severity: "blocking",
      title: `Overdue Calibration (${overdueGauges[0].toolCode})`,
      detail: `${overdueGauges[0].name} calibration expired (${overdueGauges[0].calibrationDue || "uncalibrated"}).`,
      actionHref: "/store/tooling",
      actionLabel: "Inspect Tool Crib",
    });
  }

  // 4. NCR / FAI Quality Hold Check on Active Runcard
  if (activeRunCard) {
    const ncrs = MeshStore.getState().ncrs || [];
    const activeHold = ncrs.find(
      (n) =>
        n.runcardId === activeRunCard.runCardNo &&
        (n.disposition === "quarantine" || n.disposition === "rework")
    );
    if (activeHold) {
      checks.push({
        id: `ncr-${activeHold.id}`,
        category: "quality_hold",
        severity: "blocking",
        title: `Quality Hold (${activeHold.ncrNumber})`,
        detail: `Runcard ${activeRunCard.runCardNo} is in ${activeHold.disposition.toUpperCase()} (${activeHold.defectCategory}).`,
        actionHref: "/quality/ncr",
        actionLabel: "Resolve NCR",
      });
    }
  }

  const blockingCount = checks.filter((c) => c.severity === "blocking").length;
  const warningCount = checks.filter((c) => c.severity === "warning").length;

  return {
    canRun: blockingCount === 0,
    blockingCount,
    warningCount,
    checks,
  };
}
