-- Mesh Phase 3: AI Workflows Schema
-- Run after Phase 0-1 base schema

-- Enable pgvector for diagnostic search
CREATE EXTENSION IF NOT EXISTS vector;

-- ═══════════════════════════════════════════════════════════
-- CHAT MESSAGES
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  station_id TEXT,
  sender_id TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  content TEXT NOT NULL,
  ai_metadata JSONB, -- null for human messages, structured for AI responses
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_chat_messages_tenant ON chat_messages(tenant_id, created_at DESC);
CREATE INDEX idx_chat_messages_station ON chat_messages(station_id, created_at DESC) WHERE station_id IS NOT NULL;

-- ═══════════════════════════════════════════════════════════
-- MAINTENANCE TICKETS
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS maintenance_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  machine_id TEXT NOT NULL,
  reported_by TEXT NOT NULL,
  description TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('critical', 'warning', 'info')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'diagnosed', 'resolved')),
  ai_diagnosis JSONB, -- structured diagnosis from diagnostic_agent
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX idx_maintenance_tickets_tenant ON maintenance_tickets(tenant_id, created_at DESC);
CREATE INDEX idx_maintenance_tickets_status ON maintenance_tickets(tenant_id, status) WHERE status != 'resolved';

-- ═══════════════════════════════════════════════════════════
-- MATERIAL INVENTORY
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS material_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  material_name TEXT NOT NULL,
  grade TEXT NOT NULL,
  quantity REAL NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'units',
  location TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_material_inventory_tenant ON material_inventory(tenant_id, material_name);

-- ═══════════════════════════════════════════════════════════
-- VELOCITY EVENTS (for predictive material pulls)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS velocity_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES work_tasks(id),
  step_id UUID NOT NULL REFERENCES task_steps(id),
  machine_id TEXT NOT NULL,
  cycle_time_ms INTEGER NOT NULL,
  baseline_ms INTEGER NOT NULL,
  deviation_percent REAL NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_velocity_events_task ON velocity_events(task_id, recorded_at DESC);

-- ═══════════════════════════════════════════════════════════
-- MAINTENANCE EMBEDDINGS (pgvector for diagnostic search)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS maintenance_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES maintenance_tickets(id),
  machine_model TEXT NOT NULL,
  embedding vector(1536), -- OpenAI ada-002 dimension
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_maintenance_embeddings_model ON maintenance_embeddings(machine_model);

-- Vector similarity search function
CREATE OR REPLACE FUNCTION search_similar_tickets(
  query_embedding vector(1536),
  match_machine TEXT,
  match_count INT DEFAULT 3
)
RETURNS TABLE (
  ticket_id UUID,
  summary TEXT,
  similarity REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    me.ticket_id,
    me.summary,
    1 - (me.embedding <=> query_embedding) AS similarity
  FROM maintenance_embeddings me
  WHERE me.machine_model = match_machine
  ORDER BY me.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- ═══════════════════════════════════════════════════════════
-- WEBHOOK TRIGGERS (for Edge Functions)
-- ═══════════════════════════════════════════════════════════

-- Enable realtime for chat and tickets
ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE maintenance_tickets;
ALTER PUBLICATION supabase_realtime ADD TABLE velocity_events;
