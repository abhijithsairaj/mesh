-- Mesh Phase 4: Immutable Audit Ledger
-- Tamper-proof history of every data mutation for FDA 21 CFR Part 11 / ISO 9001.

-- ═══════════════════════════════════════════════════════════
-- AUDIT LOGS TABLE
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data JSONB,
  new_data JSONB,
  changed_by UUID, -- from JWT claim
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address INET,
  user_agent TEXT
);

-- Indexes for audit queries
CREATE INDEX idx_audit_logs_table ON audit_logs(table_name, changed_at DESC);
CREATE INDEX idx_audit_logs_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(changed_by, changed_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action, changed_at DESC);

-- Prevent updates/deletes on audit_logs (immutable)
CREATE OR REPLACE FUNCTION prevent_audit_modification()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs are immutable. Updates and deletes are prohibited.';
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_logs_immutable
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION prevent_audit_modification();

-- ═══════════════════════════════════════════════════════════
-- AUDIT TRIGGER FUNCTION
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION process_audit_log()
RETURNS TRIGGER AS $$
DECLARE
  v_record_id TEXT;
  v_old_data JSONB;
  v_new_data JSONB;
  v_changed_by UUID;
BEGIN
  -- Extract record ID
  IF TG_OP = 'DELETE' THEN
    v_record_id := OLD.id::TEXT;
  ELSE
    v_record_id := NEW.id::TEXT;
  END IF;

  -- Extract old/new data
  IF TG_OP = 'INSERT' THEN
    v_old_data := NULL;
    v_new_data := row_to_json(NEW)::JSONB;
  ELSIF TG_OP = 'UPDATE' THEN
    v_old_data := row_to_json(OLD)::JSONB;
    v_new_data := row_to_json(NEW)::JSONB;
  ELSIF TG_OP = 'DELETE' THEN
    v_old_data := row_to_json(OLD)::JSONB;
    v_new_data := NULL;
  END IF;

  -- Get user from JWT (falls back to NULL if not set)
  BEGIN
    v_changed_by := current_setting('request.jwt.claim.sub', true)::UUID;
  EXCEPTION WHEN OTHERS THEN
    v_changed_by := NULL;
  END;

  INSERT INTO audit_logs (
    table_name,
    record_id,
    action,
    old_data,
    new_data,
    changed_by
  ) VALUES (
    TG_TABLE_NAME,
    v_record_id,
    TG_OP,
    v_old_data,
    v_new_data,
    v_changed_by
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ═══════════════════════════════════════════════════════════
-- ATTACH TRIGGERS TO PROTECTED TABLES
-- ═══════════════════════════════════════════════════════════

CREATE TRIGGER audit_work_tasks
  AFTER INSERT OR UPDATE OR DELETE ON work_tasks
  FOR EACH ROW
  EXECUTE FUNCTION process_audit_log();

CREATE TRIGGER audit_task_steps
  AFTER INSERT OR UPDATE OR DELETE ON task_steps
  FOR EACH ROW
  EXECUTE FUNCTION process_audit_log();

CREATE TRIGGER audit_profiles
  AFTER INSERT OR UPDATE OR DELETE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION process_audit_log();

CREATE TRIGGER audit_chat_messages
  AFTER INSERT OR UPDATE OR DELETE ON chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION process_audit_log();

CREATE TRIGGER audit_maintenance_tickets
  AFTER INSERT OR UPDATE OR DELETE ON maintenance_tickets
  FOR EACH ROW
  EXECUTE FUNCTION process_audit_log();

-- ═══════════════════════════════════════════════════════════
-- ELECTRONIC SIGNATURES TABLE (21 CFR Part 11)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS electronic_signatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  step_id UUID NOT NULL REFERENCES task_steps(id),
  signer_id TEXT NOT NULL,
  signer_name TEXT NOT NULL,
  signature_type TEXT NOT NULL CHECK (signature_type IN ('pin', 'biometric', 'rfid')),
  meaning TEXT NOT NULL, -- e.g., 'Final QC Approval', 'Batch Release'
  signed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  device_info JSONB
);

CREATE INDEX idx_electronic_signatures_step ON electronic_signatures(step_id);
CREATE INDEX idx_electronic_signatures_signer ON electronic_signatures(signer_id, signed_at DESC);

-- Audit trigger on signatures
CREATE TRIGGER audit_electronic_signatures
  AFTER INSERT OR UPDATE OR DELETE ON electronic_signatures
  FOR EACH ROW
  EXECUTE FUNCTION process_audit_log();

-- ═══════════════════════════════════════════════════════════
-- MACHINE TELEMETRY TABLE (for MQTT events)
-- ═══════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS machine_telemetry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id TEXT NOT NULL,
  machine_id TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'end_of_cycle', 'fault', 'status_change', 'heartbeat'
  payload JSONB NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_machine_telemetry_machine ON machine_telemetry(machine_id, recorded_at DESC);
CREATE INDEX idx_machine_telemetry_type ON machine_telemetry(tenant_id, event_type, recorded_at DESC);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE machine_telemetry;
ALTER PUBLICATION supabase_realtime ADD TABLE electronic_signatures;
