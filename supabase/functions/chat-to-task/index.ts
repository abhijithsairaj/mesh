// Supabase Edge Function: chat-to-task
// Intercepts chat messages, detects delegation intent, and generates
// structured task breakdowns via LLM.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Strict JSON schema for LLM output
const TASK_SCHEMA = `{
  "is_delegation": boolean,
  "task_title": string | null,
  "task_steps": string[] | null,
  "materials_needed": string[] | null,
  "confidence": number (0-1)
}`;

interface TaskBreakdown {
  is_delegation: boolean;
  task_title: string | null;
  task_steps: string[] | null;
  materials_needed: string[] | null;
  confidence: number;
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

    const payload = await req.json();
    const record = payload.record;

    // Only process messages that aren't already AI responses
    if (record.ai_metadata) {
      return new Response(JSON.stringify({ skipped: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const messageContent = record.content as string;

    // Call LLM to detect delegation intent
    const llmResponse = await callLLM(messageContent);
    const breakdown: TaskBreakdown = JSON.parse(llmResponse);

    if (!breakdown.is_delegation || !breakdown.task_title) {
      return new Response(
        JSON.stringify({ skipped: true, reason: "not_delegation" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Insert the AI-generated task into work_tasks
    const taskId = crypto.randomUUID();
    await supabase.from("work_tasks").insert({
      id: taskId,
      tenant_id: record.tenant_id,
      title: breakdown.task_title,
      current_status: "pending",
      assigned_to: null,
      station_id: record.station_id,
    });

    // Insert task steps
    if (breakdown.task_steps) {
      const steps = breakdown.task_steps.map(
        (instruction: string, index: number) => ({
          id: crypto.randomUUID(),
          task_id: taskId,
          step_sequence: index + 1,
          instruction_text: instruction,
          is_completed: false,
        })
      );
      await supabase.from("task_steps").insert(steps);
    }

    // Update the original chat message with AI metadata
    const aiMetadata = {
      type: "delegation",
      task_id: taskId,
      task_title: breakdown.task_title,
      task_steps: breakdown.task_steps,
      materials_needed: breakdown.materials_needed,
      confidence: breakdown.confidence,
      status: "dispatched",
    };

    await supabase
      .from("chat_messages")
      .update({ ai_metadata: aiMetadata })
      .eq("id", record.id);

    // If materials are needed, check inventory and flag shortages
    if (breakdown.materials_needed && breakdown.materials_needed.length > 0) {
      for (const material of breakdown.materials_needed) {
        const { data: inventory } = await supabase
          .from("material_inventory")
          .select("*")
          .eq("tenant_id", record.tenant_id)
          .ilike("material_name", `%${material}%`)
          .limit(1)
          .single();

        if (!inventory || inventory.quantity <= 0) {
          // Insert a low-stock alert chat message
          await supabase.from("chat_messages").insert({
            tenant_id: record.tenant_id,
            station_id: record.station_id,
            sender_id: "MESH-SYSTEM",
            sender_name: "MESH AI",
            content: `Low stock alert: ${material} may not be available. Consider procurement.`,
            ai_metadata: {
              type: "material_alert",
              material,
              in_stock: false,
            },
          });
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        task_id: taskId,
        steps_count: breakdown.task_steps?.length ?? 0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("chat-to-task error:", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function callLLM(message: string): Promise<string> {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) throw new Error("OPENAI_API_KEY not set");

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a manufacturing task parser. Analyze the user's message and determine if it's a delegation command (assigning work, creating tasks, requesting material prep, etc.).

Respond with EXACTLY this JSON schema:
${TASK_SCHEMA}

If the message is NOT a delegation command, set is_delegation to false.
If it IS a delegation, extract:
- task_title: a concise task name
- task_steps: ordered list of actionable steps for an operator
- materials_needed: any raw materials, tools, or parts mentioned
- confidence: 0-1 how confident you are this is a delegation

Be precise. Steps should be specific, actionable instructions for factory operators.`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    }),
  });

  const data = await response.json();
  return data.choices[0].message.content;
}
