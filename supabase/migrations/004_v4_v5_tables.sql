-- Mesh Phase 7 + Phase 8: Production tables
-- Mirrors the local Drift schema for cloud-side persistence.
-- The Drift wasm backend is currently unprovisioned in the Edge
-- build, so this is the authoritative store. When Drift is wired
-- up, rows written locally will mirror here via the AI service.

-- ═══════════════════════════════════════════════════════════
-- PHASE 7: QC + NCR + Tulip Ledger + Cleaning Batches
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS inspection_logs (
  id TEXT PRIMARY KEY,
  runcard_id TEXT NOT NULL,
  step_id TEXT NOT NULL,
  inspector_id TEXT NOT NULL,
  target_dimension DOUBLE PRECISION NOT NULL,
  upper_limit DOUBLE PRECISION NOT NULL,
  lower_limit DOUBLE PRECISION NOT NULL,
  actual_recorded_value DOUBLE PRECISION NOT NULL,
  is_pass BOOLEAN NOT NULL,
  unit TEXT,
  note TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_inspection_logs_runcard ON inspection_logs(runcard_id, recorded_at DESC);
CREATE INDEX idx_inspection_logs_step ON inspection_logs(step_id);

CREATE TABLE IF NOT EXISTS ncr_records (
  id TEXT PRIMARY KEY,
  runcard_id TEXT NOT NULL,
  step_id TEXT,
  defect_code TEXT NOT NULL,
  quantity_scrapped INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('quarantine', 'rework', 'scrapped', 'resolved')),
  inspector_id TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
CREATE INDEX idx_ncr_records_runcard ON ncr_records(runcard_id, created_at DESC);
CREATE INDEX idx_ncr_records_status ON ncr_records(status);

CREATE TABLE IF NOT EXISTS ledger_sync (
  runcard_id TEXT PRIMARY KEY,
  total_material_cost DOUBLE PRECISION NOT NULL DEFAULT 0,
  total_machine_time_cost DOUBLE PRECISION NOT NULL DEFAULT 0,
  total_scrap_cost DOUBLE PRECISION NOT NULL DEFAULT 0,
  total_revenue DOUBLE PRECISION,
  currency TEXT NOT NULL DEFAULT 'USD',
  is_synced_to_tulip BOOLEAN NOT NULL DEFAULT false,
  last_synced_at TIMESTAMPTZ,
  tulip_invoice_id TEXT
);
CREATE INDEX idx_ledger_sync_pending ON ledger_sync(is_synced_to_tulip) WHERE is_synced_to_tulip = false;

CREATE TABLE IF NOT EXISTS cleaning_batches (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  process_type TEXT NOT NULL,
  submersion_minutes INTEGER NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  technician_id TEXT,
  closed_at TIMESTAMPTZ
);
CREATE INDEX idx_cleaning_batches_status ON cleaning_batches(tenant_id, status, started_at DESC);

CREATE TABLE IF NOT EXISTS cleaning_batch_runcards (
  batch_id TEXT NOT NULL,
  runcard_id TEXT NOT NULL,
  parts_in_batch INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (batch_id, runcard_id)
);

-- ═══════════════════════════════════════════════════════════
-- PHASE 8: Tooling + Engineering + Safety
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS tool_inventory (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('insert', 'fixture', 'gauge', 'holder', 'calibration_block')),
  manufacturer TEXT,
  part_number TEXT,
  storage_location TEXT NOT NULL,
  current_holder TEXT,
  usage_cycles INTEGER NOT NULL DEFAULT 0,
  max_cycles INTEGER,
  last_calibrated_at TIMESTAMPTZ,
  next_calibration_due_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'available',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_tool_inventory_status ON tool_inventory(tenant_id, status);
CREATE INDEX idx_tool_inventory_due ON tool_inventory(next_calibration_due_at) WHERE status = 'available';

CREATE TABLE IF NOT EXISTS calibration_logs (
  id TEXT PRIMARY KEY,
  tool_id TEXT NOT NULL,
  tool_name TEXT NOT NULL,
  performed_by TEXT NOT NULL,
  performed_at TIMESTAMPTZ NOT NULL,
  result TEXT NOT NULL CHECK (result IN ('pass', 'fail', 'rejected')),
  standard TEXT,
  deviation DOUBLE PRECISION,
  next_due_at TIMESTAMPTZ NOT NULL,
  certificate_number TEXT,
  note TEXT
);
CREATE INDEX idx_calibration_logs_tool ON calibration_logs(tool_id, performed_at DESC);

CREATE TABLE IF NOT EXISTS ecn_records (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'approved', 'effective', 'rejected')),
  proposed_by TEXT NOT NULL,
  proposed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  affected_runcard_ids TEXT NOT NULL DEFAULT '',
  approver_id TEXT,
  approved_at TIMESTAMPTZ,
  effective_at TIMESTAMPTZ,
  category TEXT NOT NULL DEFAULT 'process'
);
CREATE INDEX idx_ecn_records_status ON ecn_records(tenant_id, status, proposed_at DESC);

CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('near_miss', 'first_aid', 'recordable', 'lost_time')),
  severity TEXT NOT NULL DEFAULT 'low' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  location TEXT NOT NULL,
  machine_id TEXT,
  reported_by TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'closed')),
  corrective_action TEXT,
  closed_at TIMESTAMPTZ
);
CREATE INDEX idx_incidents_status ON incidents(tenant_id, status, occurred_at DESC);

CREATE TABLE IF NOT EXISTS loto_records (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  machine_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  requested_by TEXT NOT NULL,
  installed_by TEXT NOT NULL,
  installed_at TIMESTAMPTZ NOT NULL,
  released_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'released', 'overdue_verification')),
  verification_pin TEXT NOT NULL
);
CREATE INDEX idx_loto_records_status ON loto_records(tenant_id, status, installed_at DESC);

CREATE TABLE IF NOT EXISTS training_records (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  module TEXT NOT NULL,
  certification_number TEXT,
  completed_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'current' CHECK (status IN ('current', 'expiring_soon', 'expired'))
);
CREATE INDEX idx_training_records_employee ON training_records(employee_id, expires_at);
CREATE INDEX idx_training_records_expiry ON training_records(expires_at) WHERE status != 'current';

-- ═══════════════════════════════════════════════════════════
-- ROW-LEVEL SECURITY (open during dev; tighten before launch)
-- ═══════════════════════════════════════════════════════════

ALTER TABLE inspection_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ncr_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE ledger_sync ENABLE ROW LEVEL SECURITY;
ALTER TABLE cleaning_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE cleaning_batch_runcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE tool_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE calibration_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ecn_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE loto_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_records ENABLE ROW LEVEL SECURITY;

-- Permissive policies for now (mesh_terminal role)
DO $$ BEGIN
  PERFORM 1 FROM pg_roles WHERE rolname = 'authenticated';
  IF FOUND THEN
    EXECUTE 'CREATE POLICY authenticated_all ON inspection_logs FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON ncr_records FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON ledger_sync FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON cleaning_batches FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON cleaning_batch_runcards FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON tool_inventory FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON calibration_logs FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON ecn_records FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON incidents FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON loto_records FOR ALL TO authenticated USING (true) WITH CHECK (true)';
    EXECUTE 'CREATE POLICY authenticated_all ON training_records FOR ALL TO authenticated USING (true) WITH CHECK (true)';
  END IF;
END $$;
