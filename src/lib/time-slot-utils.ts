// MESH TIME SLOT & INTERVAL CALCULATION UTILITIES
// Auto-formatter, consecutive interval generator, and downtime-aware target quantifier
// Jayon Surgical Systems MES Enterprise Platform

import { DowntimeEntry } from "@/types/machine-panel";

export interface ParsedTimeToken {
  hour: number;
  minute: number;
  totalMinutes: number;
  formattedDot: string;  // e.g. "10.00"
  formattedColon: string; // e.g. "10:00"
}

export interface ParsedTimeInterval {
  from: ParsedTimeToken;
  to: ParsedTimeToken;
  durationMinutes: number;
  formattedDot: string;  // e.g. "10.00 - 11.00"
  formattedColon: string; // e.g. "10:00 - 11:00"
}

/**
 * Parses single time token such as "10", "10.00", "10:00", "11.15", "9", "09:30"
 */
export function parseTimeToken(input: string): ParsedTimeToken | null {
  if (!input) return null;
  const clean = input.trim();
  if (!clean) return null;

  // Match: "10", "09", "10.30", "10:30", "10.00", "10:00"
  const match = clean.match(/^(\d{1,2})(?:[:.](\d{1,2}))?$/);
  if (!match) return null;

  const hour = parseInt(match[1], 10);
  const minute = match[2] !== undefined ? parseInt(match[2], 10) : 0;

  if (isNaN(hour) || isNaN(minute)) return null;
  if (hour < 0 || hour > 24 || minute < 0 || minute >= 60) return null;

  const totalMinutes = hour * 60 + minute;
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");

  return {
    hour,
    minute,
    totalMinutes,
    formattedDot: `${hh}.${mm}`,
    formattedColon: `${hh}:${mm}`,
  };
}

/**
 * Parses an interval string such as "10-11", "10 - 11", "10.00 - 11.00", "11.00-11.15", "10:00 - 11:00"
 */
export function parseTimeInterval(input: string): ParsedTimeInterval | null {
  if (!input) return null;
  const clean = input.trim();
  if (!clean) return null;

  // Split on hyphen, en-dash, em-dash, or "to"
  const parts = clean.split(/[-–—]|(?:\s+to\s+)/i);
  if (parts.length !== 2) return null;

  const from = parseTimeToken(parts[0]);
  const to = parseTimeToken(parts[1]);
  if (!from || !to) return null;

  let toMinutes = to.totalMinutes;
  // Handle cross-midnight shift if applicable (e.g. 23.00 - 07.00)
  if (toMinutes <= from.totalMinutes && to.hour < from.hour) {
    toMinutes += 24 * 60;
  }

  const durationMinutes = Math.max(0, toMinutes - from.totalMinutes);

  return {
    from,
    to,
    durationMinutes,
    formattedDot: `${from.formattedDot} - ${to.formattedDot}`,
    formattedColon: `${from.formattedColon} - ${to.formattedColon}`,
  };
}

/**
 * Auto-formats any user input string into standard dot interval format "HH.MM - HH.MM"
 * e.g. "10-11" -> "10.00 - 11.00"
 * e.g. "11-11.15" -> "11.00 - 11.15"
 * e.g. "9-10" -> "09.00 - 10.00"
 */
export function formatTimeSlot(input: string, preferDot = true): string {
  const parsed = parseTimeInterval(input);
  if (!parsed) return input;
  return preferDot ? parsed.formattedDot : parsed.formattedColon;
}

/**
 * Derives the next suggested consecutive time interval based on the last logged row
 * e.g. if last was "10.00 - 11.00", suggests "11.00 - 12.00"
 * e.g. if last was "11.00 - 11.15", suggests "11.15 - 12.00" (or 60m: "11.15 - 12.15")
 */
export function suggestNextInterval(lastTimeSlot?: string): string {
  if (!lastTimeSlot) {
    // Default initial shift slot
    return "07.00 - 08.00";
  }

  const parsed = parseTimeInterval(lastTimeSlot);
  if (!parsed) {
    return "09.00 - 10.00";
  }

  const nextFromMinutes = parsed.to.totalMinutes % (24 * 60);
  const nextFromHour = Math.floor(nextFromMinutes / 60);
  const nextFromMinute = nextFromMinutes % 60;

  // If last slot ended on a partial hour (e.g. 11.15), default to top of hour (12.00) or standard 60m
  let nextToMinutes: number;
  if (nextFromMinute !== 0) {
    // Round up to the top of the next hour (e.g. 11.15 -> 12.00 = 45 min)
    const minutesToNextHour = 60 - nextFromMinute;
    if (minutesToNextHour >= 30) {
      nextToMinutes = (nextFromMinutes + minutesToNextHour) % (24 * 60);
    } else {
      nextToMinutes = (nextFromMinutes + 60) % (24 * 60);
    }
  } else {
    // Standard 1-hour interval
    nextToMinutes = (nextFromMinutes + 60) % (24 * 60);
  }

  const nextToHour = Math.floor(nextToMinutes / 60);
  const nextToMinute = nextToMinutes % 60;

  const fH = String(nextFromHour).padStart(2, "0");
  const fM = String(nextFromMinute).padStart(2, "0");
  const tH = String(nextToHour).padStart(2, "0");
  const tM = String(nextToMinute).padStart(2, "0");

  return `${fH}.${fM} - ${tH}.${tM}`;
}

/**
 * Calculates how many minutes of logged downtime fall inside or overlap with a given time interval slot
 */
export function calculateOverlappingDowntime(
  intervalSlot: string,
  downtimes: DowntimeEntry[] = []
): { totalDowntimeMinutes: number; matchingDowntimes: DowntimeEntry[] } {
  const parsed = parseTimeInterval(intervalSlot);
  if (!parsed || downtimes.length === 0) {
    return { totalDowntimeMinutes: 0, matchingDowntimes: [] };
  }

  const slotStart = parsed.from.totalMinutes;
  const slotEnd = slotStart + parsed.durationMinutes;

  let totalDowntimeMinutes = 0;
  const matchingDowntimes: DowntimeEntry[] = [];

  downtimes.forEach((dt) => {
    const fromToken = parseTimeToken(dt.fromTime);
    const toToken = parseTimeToken(dt.toTime);
    if (!fromToken || !toToken) {
      return;
    }

    const dtStart = fromToken.totalMinutes;
    let dtEnd = toToken.totalMinutes;
    if (dtEnd <= dtStart && toToken.hour < fromToken.hour) {
      dtEnd += 24 * 60;
    }

    // Check overlap: [slotStart, slotEnd] and [dtStart, dtEnd]
    const overlapStart = Math.max(slotStart, dtStart);
    const overlapEnd = Math.min(slotEnd, dtEnd);

    if (overlapEnd > overlapStart) {
      const overlapDuration = overlapEnd - overlapStart;
      totalDowntimeMinutes += overlapDuration;
      matchingDowntimes.push(dt);
    }
  });

  return { totalDowntimeMinutes, matchingDowntimes };
}

/**
 * Derives the auto-calculated Target / Plan Quantity based on:
 * 1. Time interval duration (e.g. 15 min for 11.00 - 11.15, or 60 min for 10.00 - 11.00)
 * 2. Overlapping idle/stoppage downtime logged during that slot
 * 3. Product cycle time in minutes
 *
 * Formula:
 *   availableMinutes = max(0, intervalMinutes - downtimeMinutes)
 *   targetQty = floor(availableMinutes / cycleTime)
 */
export function calculateSlotTargetQty(
  intervalSlot: string,
  cycleTimeMinutes: number,
  downtimes: DowntimeEntry[] = []
): {
  intervalMinutes: number;
  downtimeMinutes: number;
  availableMinutes: number;
  targetQty: number;
  explanation: string;
} {
  const parsed = parseTimeInterval(intervalSlot);
  const intervalMinutes = parsed ? parsed.durationMinutes : 60;

  const { totalDowntimeMinutes } = calculateOverlappingDowntime(intervalSlot, downtimes);
  const downtimeMinutes = Math.min(intervalMinutes, totalDowntimeMinutes);
  const availableMinutes = Math.max(0, intervalMinutes - downtimeMinutes);

  const cycle = cycleTimeMinutes > 0 ? cycleTimeMinutes : 12;
  const targetQty = Math.floor(availableMinutes / cycle);

  let explanation = `${intervalMinutes}m slot`;
  if (downtimeMinutes > 0) {
    explanation += ` - ${downtimeMinutes}m idle (${availableMinutes}m net)`;
  }
  explanation += ` ÷ ${cycle}m cycle = ${targetQty} pcs`;

  return {
    intervalMinutes,
    downtimeMinutes,
    availableMinutes,
    targetQty,
    explanation,
  };
}

/**
 * Calculates estimated completion time for a run card based on remaining balance and cycle time.
 * For example: 30 nos run card with 5 min cycle time starting at 09:00 with no idle time
 * requires 150 mins (2.5 hours) -> estimated completion at 11:30.
 */
export function calculateRuncardEstimatedCompletion(
  balanceQty: number,
  cycleTimeMinutes: number,
  fromTimeStr?: string
): {
  requiredMinutes: number;
  requiredHoursFormatted: string;
  estimatedFinishTime: string | null;
} {
  const cycle = cycleTimeMinutes > 0 ? cycleTimeMinutes : 10;
  const requiredMinutes = Math.max(0, balanceQty) * cycle;
  const hours = Math.floor(requiredMinutes / 60);
  const mins = requiredMinutes % 60;
  const requiredHoursFormatted = `${hours}h ${mins > 0 ? `${mins}m` : ""}`.trim();

  let estimatedFinishTime: string | null = null;
  if (fromTimeStr) {
    const parsedToken = parseTimeToken(fromTimeStr);
    if (parsedToken) {
      const finishMinutes = parsedToken.totalMinutes + requiredMinutes;
      const fH = String(Math.floor((finishMinutes / 60) % 24)).padStart(2, "0");
      const fM = String(Math.floor(finishMinutes % 60)).padStart(2, "0");
      estimatedFinishTime = `${fH}.${fM}`;
    }
  }

  return {
    requiredMinutes,
    requiredHoursFormatted,
    estimatedFinishTime,
  };
}

