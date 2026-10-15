// Supabase Edge Function: diagnostic-agent
// Triggered when maintenance_tickets are created. Queries pgvector for
// similar historical tickets and generates AI diagnosis.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface DiagnosisResult {
  failure_modes: {
    name: string;
    probability: number;
    description: string;
  }[];
  tools_needed: string[];
  parts_needed: string[];
  recommended_action: string;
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

    // Skip if already diagnosed
    if (record.ai_diagnosis) {
      return new Response(JSON.stringify({ skipped: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Step 1: Generate embedding for the ticket description
    const embedding = await generateEmbedding(record.description);

    // Step 2: Search for similar historical tickets via pgvector
    let similarTickets: any[] = [];
    try {
      const { data } = await supabase.rpc("search_similar_tickets", {
        query_embedding: embedding,
        match_machine: record.machine_id,
        match_count: 3,
      });
      similarTickets = data ?? [];
    } catch (e) {
      // pgvector not set up yet — proceed without historical context
      console.warn("Vector search unavailable:", e);
    }

    // Step 3: Call LLM with context for diagnosis
    const diagnosis = await callLLM(
      record.description,
      record.machine_id,
      similarTickets
    );

    // Step 4: Update the ticket with AI diagnosis
    await supabase
      .from("maintenance_tickets")
      .update({ ai_diagnosis: diagnosis })
      .eq("id", record.id);

    // Step 5: Store embedding for future searches
    try {
      await supabase.from("maintenance_embeddings").insert({
        ticket_id: record.id,
        machine_model: record.machine_id,
        embedding: embedding,
        summary: record.description.substring(0, 500),
      });
    } catch (e) {
      console.warn("Embedding storage failed:", e);
    }

    // Step 6: Push diagnosis notification to chat
    const diagnosisObj = diagnosis as DiagnosisResult;
    const topFailure = diagnosisObj.failure_modes?.[0];

    await supabase.from("chat_messages").insert({
      tenant_id: record.tenant_id,
      station_id: null,
      sender_id: "MESH-DIAGNOSTIC",
      sender_name: "MESH AI",
      content: `Diagnostic ready for ${record.machine_id}: ${topFailure?.name ?? "Analysis complete"} (${Math.round((topFailure?.probability ?? 0) * 100)}% probability). ${diagnosisObj.recommended_action}`,
      ai_metadata: {
        type: "diagnosis",
        ticket_id: record.id,
        machine_id: record.machine_id,
        diagnosis: diagnosisObj,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        ticket_id: record.id,
        failure_modes: diagnosisObj.failure_modes?.length ?? 0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("diagnostic-agent error:", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function generateEmbedding(text: string): Promise<number[]> {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) throw new Error("OPENAI_API_KEY not set");

  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "text-embedding-ada-002",
      input: text.substring(0, 8000),
    }),
  });

  const data = await response.json();
  return data.data[0].embedding;
}

async function callLLM(
  description: string,
  machineId: string,
  similarTickets: any[]
): Promise<DiagnosisResult> {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) throw new Error("OPENAI_API_KEY not set");

  const historicalContext =
    similarTickets.length > 0
      ? `\nHistorical similar tickets for ${machineId}:\n${similarTickets
          .map((t) => `- ${t.summary} (similarity: ${(t.similarity * 100).toFixed(0)}%)`)
          .join("\n")}`
      : "";

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a manufacturing diagnostic AI for industrial CNC machines. Analyze the reported issue and provide a structured diagnosis.

Respond with EXACTLY this JSON schema:
{
  "failure_modes": [
    {
      "name": "string — failure mode name",
      "probability": 0.0-1.0,
      "description": "string — why this is likely"
    }
  ],
  "tools_needed": ["string — specific tools from the maintenance crib"],
  "parts_needed": ["string — specific spare parts needed"],
  "recommended_action": "string — immediate next step",
  "confidence": 0.0-1.0
}

List the top 3 most likely failure modes ranked by probability.
Be specific about tools and parts — use actual manufacturing terminology.
${historicalContext}`,
        },
        {
          role: "user",
          content: `Machine: ${machineId}\nIssue: ${description}`,
        },
      ],
    }),
  });

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}
