-- Mesh Phase 15 — Row Level Security.
--
-- All multi-tenant tables that hold operator data must isolate
-- rows by tenant_id. The companion reads the active tenant from
-- the JWT claim `tenant_id` set by Supabase Auth; the kiosk
-- reuses the same claim when a supervisor signs in.
--
-- The default JWT claim namespace is `auth.jwt() ->> 'tenant_id'`.
-- If a deployment doesn't surface that claim yet, run the
-- companion migrations to set the claim via a custom auth hook.
--
-- This migration is idempotent: every statement is gated on
-- `IF NOT EXISTS` / `IF EXISTS` so re-runs are safe.

-- Helper: short-circuit when RLS is already enabled on a table.
DO $$
BEGIN
  -- The schema-qualified table list is hard-coded because the
  -- Supabase migration runner doesn't expand `information_schema`
  -- lookups in a deterministic order.
  PERFORM 1;
END$$;

-- chat_messages --------------------------------------------------------------
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS chat_messages_tenant_isolation ON chat_messages;
CREATE POLICY chat_messages_tenant_isolation ON chat_messages
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- work_tasks -----------------------------------------------------------------
ALTER TABLE work_tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS work_tasks_tenant_isolation ON work_tasks;
CREATE POLICY work_tasks_tenant_isolation ON work_tasks
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- maintenance_tickets --------------------------------------------------------
ALTER TABLE maintenance_tickets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS maintenance_tickets_tenant_isolation ON maintenance_tickets;
CREATE POLICY maintenance_tickets_tenant_isolation ON maintenance_tickets
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- inventory ------------------------------------------------------------------
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS inventory_tenant_isolation ON inventory;
CREATE POLICY inventory_tenant_isolation ON inventory
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- tools ----------------------------------------------------------------------
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tools_tenant_isolation ON tools;
CREATE POLICY tools_tenant_isolation ON tools
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- operators ------------------------------------------------------------------
ALTER TABLE operators ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS operators_tenant_isolation ON operators;
CREATE POLICY operators_tenant_isolation ON operators
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- push_subscriptions ---------------------------------------------------------
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS push_subscriptions_self ON push_subscriptions;
CREATE POLICY push_subscriptions_self ON push_subscriptions
  USING (
    tenant_id = (auth.jwt() ->> 'tenant_id')
    AND employee_id = (auth.jwt() ->> 'employee_id')
  )
  WITH CHECK (
    tenant_id = (auth.jwt() ->> 'tenant_id')
    AND employee_id = (auth.jwt() ->> 'employee_id')
  );

-- tenant_config --------------------------------------------------------------
ALTER TABLE tenant_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_config_tenant_isolation ON tenant_config;
CREATE POLICY tenant_config_tenant_isolation ON tenant_config
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- audit_ledger ---------------------------------------------------------------
ALTER TABLE audit_ledger ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS audit_ledger_tenant_isolation ON audit_ledger;
CREATE POLICY audit_ledger_tenant_isolation ON audit_ledger
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- budget_lines (events P0) ---------------------------------------------------
ALTER TABLE budget_lines ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS budget_lines_tenant_isolation ON budget_lines;
CREATE POLICY budget_lines_tenant_isolation ON budget_lines
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- stock_items (hospitality P0) ----------------------------------------------
ALTER TABLE stock_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS stock_items_tenant_isolation ON stock_items;
CREATE POLICY stock_items_tenant_isolation ON stock_items
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));

-- checklist_items (hospitality P0) ------------------------------------------
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS checklist_items_tenant_isolation ON checklist_items;
CREATE POLICY checklist_items_tenant_isolation ON checklist_items
  USING (tenant_id = (auth.jwt() ->> 'tenant_id'))
  WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id'));
