// MESH PURE OEE ENGINE
// Mathematically sound, unit-testable OEE and Downtime aggregator
// Compliant with ISO 22400-2 & MES White-Label Standards

import {
  ShiftProductionLog,
  PartOEEResult,
  ShiftOEESummary,
  DowntimeCategory,
} from "@/types/machine-panel";

export const ALL_DOWNTIME_CATEGORIES: DowntimeCategory[] = [
  "tea_break",
  "settings_setup",
  "power_failure",
  "tool_change",
  "quality_issue",
  "material_tools_shortage",
  "manpower_shortage",
  "maintenance",
  "other",
];

export function emptyDowntimeBreakdown(): Record<DowntimeCategory, number> {
  return {
    tea_break: 0,
    settings_setup: 0,
    power_failure: 0,
    tool_change: 0,
    quality_issue: 0,
    material_tools_shortage: 0,
    manpower_shortage: 0,
    maintenance: 0,
    other: 0,
  };
}

/**
 * Calculates part-by-part and overall shift OEE metrics dynamically.
 * Pure function: zero side-effects, fully guarded against division by zero.
 */
export function calculateShiftOEE(log: ShiftProductionLog): ShiftOEESummary {
  const { entries, downtimes, plannedTimeMinutes } = log;

  // 1. Identify all unique (productName, runCardNo) pairs
  const partMap = new Map<
    string,
    {
      productName: string;
      runCardNo: string;
      cycleTime: number;
      actualProduction: number;
      acceptedQty: number;
      intervalCount: number;
    }
  >();

  entries.forEach((entry) => {
    const key = `${entry.productName}:::${entry.runCardNo}`;
    const existing = partMap.get(key) || {
      productName: entry.productName,
      runCardNo: entry.runCardNo,
      cycleTime: entry.cycleTime > 0 ? entry.cycleTime : 1.0,
      actualProduction: 0,
      acceptedQty: 0,
      intervalCount: 0,
    };

    existing.actualProduction += entry.achievedQty;
    existing.acceptedQty += entry.acceptedQty;
    existing.intervalCount += 1;
    if (entry.cycleTime > 0) existing.cycleTime = entry.cycleTime;
    partMap.set(key, existing);
  });

  // If no production entries logged yet, create an empty baseline fallback
  if (partMap.size === 0) {
    return {
      parts: [],
      averageAvailability: 0,
      averagePerformance: 0,
      averageQuality: 0,
      averageOEE: 0,
      totalPlannedTime: plannedTimeMinutes || 480,
      totalIdleTime: 0,
      totalOperatingTime: plannedTimeMinutes || 480,
      totalProduced: 0,
      totalAccepted: 0,
    };
  }

  const totalParts = partMap.size;
  const allocatedTimePerPart = Math.max(1, Math.round((plannedTimeMinutes || 480) / totalParts));

  // 2. Aggregate downtimes per part
  const partResults: PartOEEResult[] = Array.from(partMap.values()).map((part) => {
    const breakdown = emptyDowntimeBreakdown();

    downtimes.forEach((dt) => {
      // Match downtime to this part or distribute generic shift downtimes
      const matchPart = !dt.runCardNo || dt.runCardNo === part.runCardNo;
      if (matchPart && ALL_DOWNTIME_CATEGORIES.includes(dt.category)) {
        breakdown[dt.category] += dt.durationMinutes;
      }
    });

    const totalIdleTime = ALL_DOWNTIME_CATEGORIES.reduce(
      (sum, cat) => sum + (breakdown[cat] || 0),
      0
    );

    const availableTime = Math.max(0, allocatedTimePerPart - totalIdleTime);
    const requirementOnAvailableTime =
      part.cycleTime > 0 ? Math.round(availableTime / part.cycleTime) : 0;

    // Availability Rate (AE %) = Operating Time / Planned Production Time
    const ae =
      allocatedTimePerPart > 0
        ? Math.min(100, Math.max(0, (availableTime / allocatedTimePerPart) * 100))
        : 0;

    // Performance Rate (PE %) = Actual Output / Target on Available Time
    const pe =
      requirementOnAvailableTime > 0
        ? Math.min(150, Math.max(0, (part.actualProduction / requirementOnAvailableTime) * 100))
        : part.actualProduction > 0
        ? 100
        : 0;

    // Quality Rate (QE %) = Accepted Parts / Total Actual Output
    const qe =
      part.actualProduction > 0
        ? Math.min(100, Math.max(0, (part.acceptedQty / part.actualProduction) * 100))
        : 100;

    // Overall Equipment Effectiveness (OEE %) = AE * PE * QE
    const oee = Math.min(100, Math.max(0, (ae / 100) * (pe / 100) * (qe / 100) * 100));

    return {
      productName: part.productName,
      runCardNo: part.runCardNo,
      cycleTime: part.cycleTime,
      plannedTimeMinutes: allocatedTimePerPart,
      downtimeBreakdown: breakdown,
      totalIdleTime,
      availableTime,
      requirementOnAvailableTime,
      actualProduction: part.actualProduction,
      acceptedQty: part.acceptedQty,
      availabilityPercent: Number(ae.toFixed(1)),
      performancePercent: Number(pe.toFixed(1)),
      qualityPercent: Number(qe.toFixed(1)),
      oeePercent: Number(oee.toFixed(1)),
    };
  });

  // 3. Shift Average Aggregation
  const avgAE =
    partResults.reduce((acc, p) => acc + p.availabilityPercent, 0) / (partResults.length || 1);
  const avgPE =
    partResults.reduce((acc, p) => acc + p.performancePercent, 0) / (partResults.length || 1);
  const avgQE =
    partResults.reduce((acc, p) => acc + p.qualityPercent, 0) / (partResults.length || 1);
  const avgOEE =
    partResults.reduce((acc, p) => acc + p.oeePercent, 0) / (partResults.length || 1);

  const totalIdle = partResults.reduce((acc, p) => acc + p.totalIdleTime, 0);
  const totalProduced = partResults.reduce((acc, p) => acc + p.actualProduction, 0);
  const totalAccepted = partResults.reduce((acc, p) => acc + p.acceptedQty, 0);

  return {
    parts: partResults,
    averageAvailability: Number(avgAE.toFixed(1)),
    averagePerformance: Number(avgPE.toFixed(1)),
    averageQuality: Number(avgQE.toFixed(1)),
    averageOEE: Number(avgOEE.toFixed(1)),
    totalPlannedTime: plannedTimeMinutes || 480,
    totalIdleTime: totalIdle,
    totalOperatingTime: Math.max(0, (plannedTimeMinutes || 480) - totalIdle),
    totalProduced,
    totalAccepted,
  };
}
