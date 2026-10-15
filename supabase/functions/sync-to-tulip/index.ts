// sync-to-tulip — Supabase Edge Function
// Deploy: supabase functions deploy sync-to-tulip --no-verify-jwt
// Trigger: Postgres webhook on ledger_sync INSERT/UPDATE.
// Behavior: reads a ledger_sync row, POSTs cost breakdown to Tulip's
// billing API, and marks the row as synced.  Handles multiple record
// types via the `record_type` column (default 'runcard' for backward
// compatibility with Manufacturing).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const TULIP_BASE = Deno.env.get("TULIP_BASE") ?? "https://api.tulip.co/frontline-api";
const TULIP_KEY = Deno.env.get("TULIP_API_KEY") ?? "";

interface LedgerPayload {
  runcard_id: string;
  total_material_cost: number;
  total_machine_time_cost: number;
  total_scrap_cost: number;
  total_revenue: number;
  currency: string;
  invoice_id: string;
}

/** Build the Tulip invoice body based on record type. */
function buildTulipBody(ledger: Record<string, unknown>) {
  const recordType = ledger.record_type ?? "runcard";
  const extId = ledger.runcard_id as string;
  const currency = (ledger.currency as string) ?? "USD";

  switch (recordType) {
    case "cmt_stage_completion":
      return {
        external_id: extId,
        record_type: recordType,
        cost_breakdown: {
          labor: Number(ledger.total_machine_time_cost ?? 0),
        },
        revenue: Number(ledger.total_revenue ?? 0),
        currency,
      };
    case "pos_order_completion":
      return {
        external_id: extId,
        record_type: recordType,
        cost_breakdown: {
          cogs: Number(ledger.total_material_cost ?? 0),
        },
        revenue: Number(ledger.total_revenue ?? 0),
        currency,
      };
    case "vendor_routing_confirmation":
      return {
        external_id: extId,
        record_type: recordType,
        cost_breakdown: {
          material: Number(ledger.total_material_cost ?? 0),
        },
        revenue: Number(ledger.total_revenue ?? 0),
        currency,
      };
    case "runcard":
    default:
      return {
        external_id: extId,
        cost_breakdown: {
          material: Number(ledger.total_material_cost ?? 0),
          machine_time: Number(ledger.total_machine_time_cost ?? 0),
          scrap: Number(ledger.total_scrap_cost ?? 0),
        },
        revenue: Number(ledger.total_revenue ?? 0),
        currency,
      };
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const body = await req.json();
  const runcardId: string | undefined = body?.record?.id ?? body?.runcard_id ?? body?.record_id;
  if (!runcardId) {
    return new Response(
      JSON.stringify({ error: "runcard_id / record_id missing" }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  // 1. Pull ledger row (may already be staged by the originating service).
  const { data: ledger, error: ledgerErr } = await supabase
    .from("ledger_sync")
    .select("*")
    .eq("runcard_id", runcardId)
    .single();
  if (ledgerErr || !ledger) {
    return new Response(
      JSON.stringify({ error: "ledger row not found" }),
      { status: 404, headers: { "Content-Type": "application/json" } },
    );
  }
  if (ledger.is_synced_to_tulip) {
    return new Response(
      JSON.stringify({ ok: true, invoice_id: ledger.tulip_invoice_id, cached: true }),
      { headers: { "Content-Type": "application/json" } },
    );
  }

  // 2. POST to Tulip.
  const tulipPayload = buildTulipBody(ledger);

  const tulipResp = await fetch(`${TULIP_BASE}/v3/invoices`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TULIP_KEY}`,
    },
    body: JSON.stringify(tulipPayload),
  });

  if (!tulipResp.ok) {
    const text = await tulipResp.text();
    return new Response(
      JSON.stringify({ error: "tulip rejected invoice", details: text }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }

  const tulipJson = await tulipResp.json();
  const invoiceId = tulipJson?.id ?? `TLP-INV-${Date.now()}`;

  // 3. Mark synced.
  await supabase
    .from("ledger_sync")
    .update({
      is_synced_to_tulip: true,
      tulip_invoice_id: invoiceId,
      last_synced_at: new Date().toISOString(),
    })
    .eq("runcard_id", runcardId);

  return new Response(
    JSON.stringify({ ok: true, invoice_id: invoiceId, record_type: ledger.record_type ?? "runcard" }),
    { headers: { "Content-Type": "application/json" } },
  );
});
