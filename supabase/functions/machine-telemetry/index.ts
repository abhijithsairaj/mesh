// Supabase Edge Function: machine-telemetry
// Subscribes to MQTT broker for CNC machine events.
// Converts "End of Cycle", "Fault", and status signals into
// database rows that are pushed to Kiosk via realtime.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface MachineEvent {
  machine_id: string;
  event_type: "end_of_cycle" | "fault" | "status_change" | "heartbeat";
  payload: Record<string, unknown>;
  tenant_id: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const event: MachineEvent = await req.json();

    // Validate required fields
    if (!event.machine_id || !event.event_type || !event.tenant_id) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Insert telemetry row
    const { error: insertError } = await supabase
      .from("machine_telemetry")
      .insert({
        tenant_id: event.tenant_id,
        machine_id: event.machine_id,
        event_type: event.event_type,
        payload: event.payload,
      });

    if (insertError) {
      throw insertError;
    }

    // Handle fault events — create maintenance ticket + alert chat
    if (event.event_type === "fault") {
      const faultCode = event.payload.fault_code ?? "UNKNOWN";
      const faultDesc =
        event.payload.description ?? `Machine fault on ${event.machine_id}`;

      // Create maintenance ticket
      await supabase.from("maintenance_tickets").insert({
        tenant_id: event.tenant_id,
        machine_id: event.machine_id,
        reported_by: "MACHINE-AUTO",
        description: `Automated fault report: ${faultDesc} (Code: ${faultCode})`,
        severity: "critical",
        status: "open",
      });

      // Push alert to station chat
      await supabase.from("chat_messages").insert({
        tenant_id: event.tenant_id,
        station_id: event.machine_id,
        sender_id: "MESH-MACHINE",
        sender_name: "MACHINE ALERT",
        content: `FAULT: ${event.machine_id} — ${faultDesc} [${faultCode}]`,
        ai_metadata: {
          type: "machine_fault",
          machine_id: event.machine_id,
          fault_code: faultCode,
        },
      });
    }

    // Handle end_of_cycle — update machine status
    if (event.event_type === "end_of_cycle") {
      const cycleTime = event.payload.cycle_time_ms ?? 0;
      const partCount = event.payload.part_count ?? 0;

      // Push status update to station chat
      await supabase.from("chat_messages").insert({
        tenant_id: event.tenant_id,
        station_id: event.machine_id,
        sender_id: "MESH-MACHINE",
        sender_name: event.machine_id,
        content: `Cycle complete. ${partCount} parts in ${Math.round((cycleTime as number) / 1000)}s`,
        ai_metadata: {
          type: "cycle_complete",
          machine_id: event.machine_id,
          cycle_time_ms: cycleTime,
          part_count: partCount,
        },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        event_type: event.event_type,
        machine_id: event.machine_id,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("machine-telemetry error:", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
