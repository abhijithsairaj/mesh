// Supabase Edge Function: push-notify
// Phase 11 — Targeted FCM push notifications for the mesh_companion
// mobile app. Fires whenever a critical alert is created in the
// production schema (NCR, maintenance ticket, ECN review, etc).
//
// The function is invoked via supabase.functions.invoke() from either
// the Flutter app, the kiosk, or another edge function. It looks up
// the active supervisor's device tokens in `push_subscriptions`,
// dispatches a single FCM data message to each, and returns the
// results. Idempotent: if no subscriptions are present, returns 200
// with an empty array.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface PushPayload {
  tenant_id: string;
  recipient_id: string; // employee id
  title: string;
  body: string;
  data?: Record<string, string>;
  // Optional deep-link override
  route?: string;
}

interface PushSubscription {
  id: string;
  fcm_token: string;
  platform: "ios" | "android";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders,
    });
  }

  let payload: PushPayload;
  try {
    payload = (await req.json()) as PushPayload;
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  if (!payload.tenant_id || !payload.recipient_id || !payload.title) {
    return new Response(
      JSON.stringify({ error: "tenant_id, recipient_id, and title are required" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const fcmServerKey = Deno.env.get("FCM_SERVER_KEY") ?? "";

  if (!supabaseUrl || !serviceKey) {
    return new Response(
      JSON.stringify({ error: "Server not configured" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  // Look up the active subscriptions for this recipient + tenant.
  const { data: subs, error: subErr } = await supabase
    .from("push_subscriptions")
    .select("id,fcm_token,platform")
    .eq("tenant_id", payload.tenant_id)
    .eq("employee_id", payload.recipient_id)
    .eq("active", true);

  if (subErr) {
    return new Response(
      JSON.stringify({ error: subErr.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const subscriptions = (subs ?? []) as PushSubscription[];
  if (subscriptions.length === 0) {
    return new Response(
      JSON.stringify({ sent: 0, reason: "no_subscriptions" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  // FCM legacy HTTP — works for both iOS and Android via the same
  // endpoint. Companion app uses the data-only flavor so iOS can
  // handle the deep-link in the foreground.
  const fcmEndpoint = "https://fcm.googleapis.com/fcm/send";
  const results: { id: string; ok: boolean; error?: string }[] = [];

  for (const sub of subscriptions) {
    const fcmBody = {
      to: sub.fcm_token,
      priority: "high",
      notification: {
        title: payload.title,
        body: payload.body,
        sound: "default",
      },
      data: {
        ...(payload.data ?? {}),
        route: payload.route ?? "/pulse",
        tenant_id: payload.tenant_id,
      },
    };
    try {
      const resp = await fetch(fcmEndpoint, {
        method: "POST",
        headers: {
          "Authorization": `key=${fcmServerKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(fcmBody),
      });
      if (!resp.ok) {
        const text = await resp.text();
        results.push({ id: sub.id, ok: false, error: text });
        continue;
      }
      results.push({ id: sub.id, ok: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      results.push({ id: sub.id, ok: false, error: msg });
    }
  }

  return new Response(
    JSON.stringify({ sent: results.filter((r) => r.ok).length, results }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
});
