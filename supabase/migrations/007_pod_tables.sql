-- Mesh Phase 14 — Pod tables (Events / Apparel / Hospitality) +
-- Apparel P0 costing & samples + operator directory.
--
-- Mirrors the local Drift schema so every enqueueOrPush() target the
-- kiosk writes to exists server-side. tenant_id is TEXT to match the
-- payloads the terminals push ('default' bootstrap tenant).
-- All tables are added to the supabase_realtime publication so a
-- second kiosk receives inbound updates via MeshStreamMultiplexer.

-- ═══════════════════════════════════════════════════════════
-- OPERATOR DIRECTORY (replaces hardcoded PIN auth)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS operators (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  employee_number TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'operator'
    CHECK (role IN ('operator', 'supervisor', 'maintenance', 'admin')),
  pin TEXT NOT NULL,
  badge_id TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_operators_employee ON operators(tenant_id, employee_number);
CREATE UNIQUE INDEX idx_operators_badge ON operators(badge_id) WHERE badge_id IS NOT NULL;

-- ═══════════════════════════════════════════════════════════
-- EVENTS POD
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS run_of_show_cues (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  event_id TEXT NOT NULL,
  cue_number INTEGER NOT NULL,
  description TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'live', 'done')),
  owner_role TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_ros_event ON run_of_show_cues(tenant_id, event_id, cue_number);

CREATE TABLE IF NOT EXISTS roster_entries (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  event_id TEXT NOT NULL,
  person_id TEXT NOT NULL,
  role TEXT NOT NULL,
  geo_location TEXT,
  checked_in_at TIMESTAMPTZ
);
CREATE INDEX idx_roster_event ON roster_entries(tenant_id, event_id);

CREATE TABLE IF NOT EXISTS vendor_routing_records (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  event_id TEXT NOT NULL,
  vendor_id TEXT NOT NULL,
  delivery_window TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  geofence_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_vendor_event ON vendor_routing_records(tenant_id, event_id);

-- ═══════════════════════════════════════════════════════════
-- APPAREL POD
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS tech_packs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  style_id TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  spec_json JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_tech_packs_style ON tech_packs(tenant_id, style_id);

CREATE TABLE IF NOT EXISTS cmt_stages (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  style_id TEXT NOT NULL,
  stage TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  assigned_operator_id TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_cmt_style ON cmt_stages(tenant_id, style_id);

CREATE TABLE IF NOT EXISTS creator_portal_requests (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  creator_id TEXT NOT NULL,
  style_id TEXT NOT NULL,
  approval_status TEXT NOT NULL DEFAULT 'submitted',
  comments TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_creator_style ON creator_portal_requests(tenant_id, style_id);

CREATE TABLE IF NOT EXISTS costing_entries (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  tech_pack_id TEXT NOT NULL,
  style_id TEXT NOT NULL,
  bom_json JSONB NOT NULL DEFAULT '[]',
  material_cost_total DOUBLE PRECISION NOT NULL DEFAULT 0,
  labor_cost_total DOUBLE PRECISION NOT NULL DEFAULT 0,
  overhead_cost_total DOUBLE PRECISION NOT NULL DEFAULT 0,
  margin_pct DOUBLE PRECISION NOT NULL DEFAULT 0,
  final_price DOUBLE PRECISION NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_costing_style ON costing_entries(tenant_id, style_id);

CREATE TABLE IF NOT EXISTS sample_requests (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  tech_pack_id TEXT NOT NULL,
  style_id TEXT NOT NULL,
  sample_type TEXT NOT NULL
    CHECK (sample_type IN ('proto', 'fit', 'preprod', 'top')),
  status TEXT NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'in_progress', 'approved', 'rejected')),
  assigned_to TEXT,
  notes TEXT,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  due_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);
CREATE INDEX idx_samples_style ON sample_requests(tenant_id, style_id);

-- ═══════════════════════════════════════════════════════════
-- HOSPITALITY POD
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS pos_orders (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  order_number TEXT NOT NULL,
  items_json JSONB NOT NULL DEFAULT '[]',
  total DOUBLE PRECISION NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open',
  channel TEXT NOT NULL DEFAULT 'dine_in',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pos_orders_created ON pos_orders(tenant_id, created_at DESC);

CREATE TABLE IF NOT EXISTS shift_handoffs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  outgoing_operator_id TEXT NOT NULL,
  incoming_operator_id TEXT NOT NULL,
  notes TEXT,
  cash_drawer_delta DOUBLE PRECISION NOT NULL DEFAULT 0,
  handoff_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_handoffs_time ON shift_handoffs(tenant_id, handoff_at DESC);

CREATE TABLE IF NOT EXISTS inventory_pulls (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  item_id TEXT NOT NULL,
  qty_pulled DOUBLE PRECISION NOT NULL DEFAULT 0,
  pulled_by_operator_id TEXT NOT NULL,
  pulled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source_station TEXT
);
CREATE INDEX idx_pulls_time ON inventory_pulls(tenant_id, pulled_at DESC);

-- ═══════════════════════════════════════════════════════════
-- REALTIME — inbound sync for every pod table
-- ═══════════════════════════════════════════════════════════

ALTER PUBLICATION supabase_realtime ADD TABLE operators;
ALTER PUBLICATION supabase_realtime ADD TABLE run_of_show_cues;
ALTER PUBLICATION supabase_realtime ADD TABLE roster_entries;
ALTER PUBLICATION supabase_realtime ADD TABLE vendor_routing_records;
ALTER PUBLICATION supabase_realtime ADD TABLE tech_packs;
ALTER PUBLICATION supabase_realtime ADD TABLE cmt_stages;
ALTER PUBLICATION supabase_realtime ADD TABLE creator_portal_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE costing_entries;
ALTER PUBLICATION supabase_realtime ADD TABLE sample_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE pos_orders;
ALTER PUBLICATION supabase_realtime ADD TABLE shift_handoffs;
ALTER PUBLICATION supabase_realtime ADD TABLE inventory_pulls;

-- ═══════════════════════════════════════════════════════════
-- SEED — demo operators matching the kiosk PIN flow
-- ═══════════════════════════════════════════════════════════

INSERT INTO operators (id, tenant_id, employee_number, full_name, role, pin, badge_id)
VALUES
  ('op-emp-001', 'default', 'EMP-001', 'John Doe', 'operator', '1234', 'BADGE-JD'),
  ('op-mgr-001', 'default', 'MGR-001', 'Jane Smith', 'supervisor', '9999', 'BADGE-JS')
ON CONFLICT (id) DO NOTHING;
