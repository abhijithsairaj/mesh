-- Mesh Phase 9 — Strict multi-tenant isolation for the SaaS scaling plan.
-- Every v4 + v5 table gains a NOT NULL tenant_id column and a
-- tenant-isolation RLS policy. The policies rely on the `profiles`
-- table mapping `auth.uid()` → `tenant_id` (seeded in migration 002).

-- ═══════════════════════════════════════════════════════════
-- 1. tenant_id column add + backfill
-- ═══════════════════════════════════════════════════════════

ALTER TABLE inspection_logs
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE ncr_records
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE ledger_sync
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE cleaning_batches
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE cleaning_batch_runcards
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE tool_inventory
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE calibration_logs
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE ecn_records
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE incidents
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE loto_records
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

ALTER TABLE training_records
  ADD COLUMN IF NOT EXISTS tenant_id UUID;

-- Backfill any pre-Phase 9 rows to the bootstrap tenant.
DO $$
DECLARE
  bootstrap UUID;
BEGIN
  SELECT id INTO bootstrap FROM profiles WHERE is_bootstrap = true LIMIT 1;
  IF bootstrap IS NULL THEN
    SELECT id INTO bootstrap FROM profiles ORDER BY created_at ASC LIMIT 1;
  END IF;

  IF bootstrap IS NOT NULL THEN
    UPDATE inspection_logs SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE ncr_records SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE ledger_sync SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE cleaning_batches SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE cleaning_batch_runcards SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE tool_inventory SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE calibration_logs SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE ecn_records SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE incidents SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE loto_records SET tenant_id = bootstrap WHERE tenant_id IS NULL;
    UPDATE training_records SET tenant_id = bootstrap WHERE tenant_id IS NULL;
  END IF;
END $$;

-- Enforce NOT NULL once the backfill is in place.
ALTER TABLE inspection_logs ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE ncr_records ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE ledger_sync ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE cleaning_batches ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE cleaning_batch_runcards ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE tool_inventory ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE calibration_logs ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE ecn_records ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE incidents ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE loto_records ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE training_records ALTER COLUMN tenant_id SET NOT NULL;

-- Index for tenant-scoped queries.
CREATE INDEX IF NOT EXISTS idx_inspection_logs_tenant
  ON inspection_logs(tenant_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_ncr_records_tenant
  ON ncr_records(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ledger_sync_tenant
  ON ledger_sync(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cleaning_batches_tenant
  ON cleaning_batches(tenant_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_cleaning_batch_runcards_tenant
  ON cleaning_batch_runcards(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tool_inventory_tenant
  ON tool_inventory(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_calibration_logs_tenant
  ON calibration_logs(tenant_id, performed_at DESC);
CREATE INDEX IF NOT EXISTS idx_ecn_records_tenant
  ON ecn_records(tenant_id, status, proposed_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_tenant
  ON incidents(tenant_id, status, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_loto_records_tenant
  ON loto_records(tenant_id, status, installed_at DESC);
CREATE INDEX IF NOT EXISTS idx_training_records_tenant
  ON training_records(tenant_id, employee_id);

-- ═══════════════════════════════════════════════════════════
-- 2. RLS — replace permissive "authenticated_all" with
--    tenant-scoped policies. The mapping helper function
--    current_tenant_id() is created if it doesn't exist yet.
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION current_tenant_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT tenant_id
  FROM profiles
  WHERE id = auth.uid()
  LIMIT 1
$$;

-- Drop the permissive policies from migration 004.
DO $$ BEGIN
  PERFORM 1 FROM pg_policies WHERE policyname = 'authenticated_all';
  IF FOUND THEN
    EXECUTE 'DROP POLICY authenticated_all ON inspection_logs';
    EXECUTE 'DROP POLICY authenticated_all ON ncr_records';
    EXECUTE 'DROP POLICY authenticated_all ON ledger_sync';
    EXECUTE 'DROP POLICY authenticated_all ON cleaning_batches';
    EXECUTE 'DROP POLICY authenticated_all ON cleaning_batch_runcards';
    EXECUTE 'DROP POLICY authenticated_all ON tool_inventory';
    EXECUTE 'DROP POLICY authenticated_all ON calibration_logs';
    EXECUTE 'DROP POLICY authenticated_all ON ecn_records';
    EXECUTE 'DROP POLICY authenticated_all ON incidents';
    EXECUTE 'DROP POLICY authenticated_all ON loto_records';
    EXECUTE 'DROP POLICY authenticated_all ON training_records';
  END IF;
END $$;

-- Tenant-scoped SELECT/INSERT/UPDATE/DELETE policies.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON inspection_logs
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON ncr_records
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON ledger_sync
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON cleaning_batches
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON cleaning_batch_runcards
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON tool_inventory
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON calibration_logs
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON ecn_records
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON incidents
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON loto_records
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
    EXECUTE $SQL$
      CREATE POLICY tenant_isolation ON training_records
        FOR ALL TO authenticated
        USING (tenant_id = current_tenant_id())
        WITH CHECK (tenant_id = current_tenant_id())
    $SQL$;
  END IF;
END $$;

-- ═══════════════════════════════════════════════════════════
-- 3. Trigger — auto-stamp tenant_id on inserts from the Edge
--    function or any service role caller. Prevents drift-side
--    omissions from corrupting the tenant boundary.
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION stamp_tenant_id()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.tenant_id IS NULL THEN
    NEW.tenant_id := current_tenant_id();
  END IF;
  RETURN NEW;
END
$$;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'inspection_logs',
    'ncr_records',
    'ledger_sync',
    'cleaning_batches',
    'cleaning_batch_runcards',
    'tool_inventory',
    'calibration_logs',
    'ecn_records',
    'incidents',
    'loto_records',
    'training_records'
  ]) LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_stamp_tenant ON %I', t);
    EXECUTE format(
      'CREATE TRIGGER trg_stamp_tenant BEFORE INSERT ON %I
       FOR EACH ROW EXECUTE FUNCTION stamp_tenant_id()', t);
  END LOOP;
END $$;
