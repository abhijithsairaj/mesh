-- Mesh Phase 15 — Events P0 budget tracking + Hospitality P0
-- auto-depletion stock and opening/closing checklists.
-- Mirrors the local Drift schema; tenant_id TEXT matches terminal payloads.

CREATE TABLE IF NOT EXISTS budget_lines (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  event_id TEXT NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('av', 'catering', 'staffing', 'decor', 'other')),
  planned_amount DOUBLE PRECISION NOT NULL DEFAULT 0,
  actual_amount DOUBLE PRECISION NOT NULL DEFAULT 0,
  note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_budget_event ON budget_lines(tenant_id, event_id);

CREATE TABLE IF NOT EXISTS stock_items (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  name TEXT NOT NULL,
  qty_on_hand DOUBLE PRECISION NOT NULL DEFAULT 0,
  par_level DOUBLE PRECISION NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'unit',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_stock_name ON stock_items(tenant_id, name);

CREATE TABLE IF NOT EXISTS checklist_items (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'default',
  checklist_type TEXT NOT NULL
    CHECK (checklist_type IN ('opening', 'closing')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  label TEXT NOT NULL,
  is_done BOOLEAN NOT NULL DEFAULT false,
  done_by_operator_id TEXT,
  done_at TIMESTAMPTZ,
  shift_key TEXT NOT NULL DEFAULT ''
);
CREATE INDEX idx_checklist_lookup ON checklist_items(tenant_id, checklist_type, shift_key);

ALTER PUBLICATION supabase_realtime ADD TABLE budget_lines;
ALTER PUBLICATION supabase_realtime ADD TABLE stock_items;
ALTER PUBLICATION supabase_realtime ADD TABLE checklist_items;

-- Demo budget for EVT-001 (planned vs seeded actuals)
INSERT INTO budget_lines (id, tenant_id, event_id, category, planned_amount, actual_amount)
VALUES
  ('budget-av',       'default', 'EVT-001', 'av',       12000, 11450),
  ('budget-catering', 'default', 'EVT-001', 'catering',  8000,  9120),
  ('budget-staffing', 'default', 'EVT-001', 'staffing',  6500,  6100),
  ('budget-decor',    'default', 'EVT-001', 'decor',     3000,  3480),
  ('budget-other',    'default', 'EVT-001', 'other',     1500,   980)
ON CONFLICT (id) DO NOTHING;

-- Demo stock with par levels
INSERT INTO stock_items (id, tenant_id, name, qty_on_hand, par_level, unit) VALUES
  ('stock-milk',    'default', 'Milk',          18, 24, 'L'),
  ('stock-beans',   'default', 'EspressoBeans',  6,  8, 'kg'),
  ('stock-spinach', 'default', 'Spinach',        5, 10, 'kg'),
  ('stock-bread',   'default', 'Bread',         22, 20, 'unit'),
  ('stock-eggs',    'default', 'Eggs',          60, 90, 'unit')
ON CONFLICT (id) DO NOTHING;

-- Opening / closing checklist templates
INSERT INTO checklist_items (id, tenant_id, checklist_type, sort_order, label) VALUES
  ('chk-o1', 'default', 'opening', 1, 'Count cash drawer against closing report'),
  ('chk-o2', 'default', 'opening', 2, 'Brew first coffee batch + calibrate grinder'),
  ('chk-o3', 'default', 'opening', 3, 'Wipe stations, restock cups/lids/napkins'),
  ('chk-o4', 'default', 'opening', 4, 'Check fridge temps (<= 4C) and log'),
  ('chk-o5', 'default', 'opening', 5, 'Verify POS terminal connects to mesh'),
  ('chk-c1', 'default', 'closing', 1, 'Close till, count drawer, record delta'),
  ('chk-c2', 'default', 'closing', 2, 'Seal + label perishables with prep dates'),
  ('chk-c3', 'default', 'closing', 3, 'Run cleaning cycle on espresso machine'),
  ('chk-c4', 'default', 'closing', 4, 'Empty bins, break down cardboard'),
  ('chk-c5', 'default', 'closing', 5, 'Lock walk-in cooler + back door')
ON CONFLICT (id) DO NOTHING;
