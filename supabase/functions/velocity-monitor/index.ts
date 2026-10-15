// Supabase Edge Function: velocity-monitor
// Triggered by task_steps completion events. Calculates cycle time
// deviation and predicts material depletion.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Baseline cycle times per machine (ms) — in production, derived from history
const BASELINES: Record<string, number> = {
  "CNC-01": 180000,
  "CNC-02": 180000,
  "CNC-03": 240000,
  "CNC-04": 200000,
  default: 180000,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const payload = await req.json();
    const record = payload.record;

    // Only process completed steps
    if (!record.is_completed) {
      return new Response(JSON.stringify({ skipped: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get the parent task to find machine/station
    const { data: task } = await supabase
      .from("work_tasks")
      .select("*, station_id")
      .eq("id", record.task_id)
      .single();

    if (!task) {
      return new Response(JSON.stringify({ error: "task not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const machineId = task.station_id ?? "default";
    const baselineMs = BASELINES[machineId] ?? BASELINES["default"];

    // Calculate cycle time from step created → completed
    const createdAt = new Date(record.created_at).getTime();
    const completedAt = new Date(record.completed_at).getTime();
    const cycleTimeMs = completedAt - createdAt;

    const deviationPercent = ((cycleTimeMs - baselineMs) / baselineMs) * 100;

    // Record velocity event
    await supabase.from("velocity_events").insert({
      task_id: record.task_id,
      step_id: record.id,
      machine_id: machineId,
      cycle_time_ms: cycleTimeMs,
      baseline_ms: baselineMs,
      deviation_percent: deviationPercent,
    });

    // If operator is >15% faster than baseline, predict material depletion
    if (deviationPercent < -15) {
      // Get remaining steps to estimate depletion time
      const { count: remainingSteps } = await supabase
        .from("task_steps")
        .select("*", { count: "exact", head: true })
        .eq("task_id", record.task_id)
        .eq("is_completed", false);

      const avgCycleTime = cycleTimeMs;
      const estimatedDepletionMs = (remainingSteps ?? 0) * avgCycleTime;
      const estimatedDepletionMin = Math.round(
        estimatedDepletionMs / 60000
      );

      // Push a velocity alert to chat
      await supabase.from("chat_messages").insert({
        tenant_id: task.tenant_id,
        station_id: task.station_id,
        sender_id: "MESH-VELOCITY",
        sender_name: "MESH AI",
        content: `Velocity alert: Operator running ${Math.abs(Math.round(deviationPercent))}% faster than baseline on ${machineId}. Estimated material depletion in ${estimatedDepletionMin} minutes. Pre-stage materials now.`,
        ai_metadata: {
          type: "velocity_alert",
          machine_id: machineId,
          deviation_percent: deviationPercent,
          estimated_depletion_min: estimatedDepletionMin,
          remaining_steps: remainingSteps ?? 0,
          task_id: record.task_id,
        },
      });

      // Also create a maintenance/warning ticket
      await supabase.from("maintenance_tickets").insert({
        tenant_id: task.tenant_id,
        machine_id: machineId,
        reported_by: "MESH-VELOCITY",
        description: `Material pre-staging required. Operator at ${Math.abs(Math.round(deviationPercent))}% above baseline velocity. Estimated depletion: ${estimatedDepletionMin} min.`,
        severity: "warning",
        status: "open",
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        cycle_time_ms: cycleTimeMs,
        deviation_percent: deviationPercent,
        alert_triggered: deviationPercent < -15,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("velocity-monitor error:", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
