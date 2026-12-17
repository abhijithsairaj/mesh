"use client";

import { supabase } from "./supabase";

export interface ChatToTaskResult {
  source: "edge" | "local_fallback";
  is_delegation: boolean;
  task_title: string | null;
  task_steps: string[];
  materials_needed: string[];
  confidence: number;
}

export interface DiagnosticAgentResult {
  source: "edge" | "local_fallback";
  failure_modes: { name: string; probability: number; description: string }[];
  tools_needed: string[];
  parts_needed: string[];
  recommended_action: string;
  confidence: number;
}

export interface VelocityMonitorResult {
  source: "edge" | "local_fallback";
  cycle_time_ms: number;
  deviation_percent: number;
  alert_triggered: boolean;
  message: string;
}

function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return Boolean(url && !url.includes("offline-mock.mesh.internal") && !url.includes("YOUR-PROJECT"));
}

/**
 * Invokes the `chat-to-task` Supabase Edge Function, falling back to deterministic
 * local parsing when Supabase is offline or unconfigured.
 */
export async function invokeChatToTask(
  content: string,
  tenantId = "default",
  stationId?: string
): Promise<ChatToTaskResult> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.functions.invoke("chat-to-task", {
        body: {
          record: {
            id: `msg-${Date.now()}`,
            tenant_id: tenantId,
            station_id: stationId || null,
            content,
            ai_metadata: null,
          },
        },
      });
      if (!error && data && !data.skipped) {
        return {
          source: "edge",
          is_delegation: true,
          task_title: data.task_title || "Delegated Shopfloor Task",
          task_steps: data.task_steps || [],
          materials_needed: data.materials_needed || [],
          confidence: data.confidence ?? 0.85,
        };
      }
    } catch {
      // fall through to local parser
    }
  }

  const lower = content.toLowerCase();
  const isDelegation =
    lower.includes("assign") ||
    lower.includes("prep") ||
    lower.includes("check") ||
    lower.includes("inspect") ||
    lower.includes("replace") ||
    lower.includes("run");

  const materials: string[] = [];
  if (lower.includes("titanium") || lower.includes("ti")) materials.push("Ti-6Al-4V ELI Bar");
  if (lower.includes("peek")) materials.push("PEEK-OPTIMA Rod");
  if (lower.includes("coolant") || lower.includes("brix")) materials.push("Synthetic Coolant Concentrate");
  if (lower.includes("end mill") || lower.includes("tool")) materials.push("Carbide Micro End Mill");

  return {
    source: "local_fallback",
    is_delegation: isDelegation,
    task_title: isDelegation ? content.slice(0, 60) : null,
    task_steps: isDelegation
      ? [
          "Verify machine LOTO & line clearance status",
          "Stage required materials/tooling from crib",
          "Execute operation & log dimensional FAI",
        ]
      : [],
    materials_needed: materials,
    confidence: isDelegation ? 0.78 : 0.25,
  };
}

/**
 * Invokes the `diagnostic-agent` Supabase Edge Function for CNC/equipment breakdown tickets,
 * with a structured local heuristic fallback when offline.
 */
export async function invokeDiagnosticAgent(params: {
  ticketId: string;
  machineId: string;
  description: string;
  tenantId?: string;
}): Promise<DiagnosticAgentResult> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.functions.invoke("diagnostic-agent", {
        body: {
          record: {
            id: params.ticketId,
            tenant_id: params.tenantId || "default",
            machine_id: params.machineId,
            description: params.description,
            ai_diagnosis: null,
          },
        },
      });
      if (!error && data?.success) {
        return {
          source: "edge",
          failure_modes: data.failure_modes || [],
          tools_needed: data.tools_needed || [],
          parts_needed: data.parts_needed || [],
          recommended_action: data.recommended_action || "Edge AI diagnosis dispatched.",
          confidence: data.confidence ?? 0.88,
        };
      }
    } catch {
      // fall through to local diagnostic heuristic
    }
  }

  const desc = params.description.toLowerCase();
  if (desc.includes("spindle") || desc.includes("vibration") || desc.includes("chatter")) {
    return {
      source: "local_fallback",
      failure_modes: [
        { name: "Spindle Bearing Wear / Runout", probability: 0.68, description: "High-frequency vibration or axial play under load." },
        { name: "Toolholder Taper Contamination", probability: 0.22, description: "Chip or coolant residue in HSK/BT40 taper." },
        { name: "Collet / Drawbar Clamping Loss", probability: 0.1, description: "Insufficient pull-force causing tool micro-chatter." },
      ],
      tools_needed: ["Dial Test Indicator (0.001mm)", "Spindle Force Gauge", "Taper Wiper"],
      parts_needed: ["HSK-A63 Collet Nut", "Ceramic Spindle Bearing Kit"],
      recommended_action: "Halt spindle immediately, measure TIR runout (<0.003mm), and inspect taper before resuming.",
      confidence: 0.84,
    };
  }

  if (desc.includes("coolant") || desc.includes("brix") || desc.includes("temp")) {
    return {
      source: "local_fallback",
      failure_modes: [
        { name: "Coolant Pump Cavitation / Filter Clog", probability: 0.61, description: "Restricted suction line reducing high-pressure flow." },
        { name: "Brix Concentration Drift", probability: 0.29, description: "Evaporation or tramp oil diluting emulsion." },
        { name: "Chiller Solenoid Fault", probability: 0.1, description: "Thermal exchange loop not regulating sump temp." },
      ],
      tools_needed: ["Optical Refractometer", "Flow Meter", "Filter Wrench"],
      parts_needed: ["5-Micron Bag Filter", "Synthetic Coolant Concentrate"],
      recommended_action: "Check sump level, clean 5-micron bag filter, and restore Brix to 7.5–9.0%.",
      confidence: 0.81,
    };
  }

  return {
    source: "local_fallback",
    failure_modes: [
      { name: "Axis Servo / Sensor Fault", probability: 0.55, description: "Intermittent encoder or limit-switch signal." },
      { name: "Pneumatic / Hydraulic Pressure Drop", probability: 0.3, description: "Line pressure below threshold during tool change." },
      { name: "Control Relay / Fuse Trip", probability: 0.15, description: "Transient overcurrent on auxiliary drive." },
    ],
    tools_needed: ["Digital Multimeter", "Pressure Gauge", "CNC Alarm Manual"],
    parts_needed: ["24VDC Proximity Sensor", "Air Regulator Seal Kit"],
    recommended_action: "Lockout/Tagout (LOTO) cabinet, capture CNC alarm code, and verify 24VDC control bus.",
    confidence: 0.76,
  };
}

/**
 * Invokes the `velocity-monitor` Edge Function or computes cycle-time deviation locally.
 */
export async function invokeVelocityMonitor(params: {
  taskId: string;
  stepId: string;
  machineId: string;
  actualCycleMinutes: number;
  baselineCycleMinutes: number;
}): Promise<VelocityMonitorResult> {
  const baselineMs = Math.max(1, params.baselineCycleMinutes) * 60000;
  const cycleMs = Math.max(1, params.actualCycleMinutes) * 60000;
  const deviationPercent = ((cycleMs - baselineMs) / baselineMs) * 100;
  const alertTriggered = deviationPercent < -15;

  if (isSupabaseConfigured()) {
    try {
      const now = Date.now();
      const { data, error } = await supabase.functions.invoke("velocity-monitor", {
        body: {
          record: {
            id: params.stepId,
            task_id: params.taskId,
            is_completed: true,
            created_at: new Date(now - cycleMs).toISOString(),
            completed_at: new Date(now).toISOString(),
          },
        },
      });
      if (!error && data?.success) {
        return {
          source: "edge",
          cycle_time_ms: data.cycle_time_ms,
          deviation_percent: data.deviation_percent,
          alert_triggered: data.alert_triggered,
          message: data.alert_triggered
            ? `Velocity alert: ${Math.abs(Math.round(data.deviation_percent))}% faster than baseline — pre-stage raw materials.`
            : "Cycle velocity within nominal baseline.",
        };
      }
    } catch {
      // fall through to local calculation
    }
  }

  return {
    source: "local_fallback",
    cycle_time_ms: cycleMs,
    deviation_percent: deviationPercent,
    alert_triggered: alertTriggered,
    message: alertTriggered
      ? `Velocity alert: Running ${Math.abs(Math.round(deviationPercent))}% faster than baseline on ${params.machineId}. Pre-stage materials.`
      : "Cycle velocity within nominal baseline.",
  };
}
