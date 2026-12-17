# MESH — Codebase Audit Report

> **Audit Scope:** Read-only inspection of repository `d:\mesh nextjs` (`main` branch at `b03acd9`, plus uncommitted working-tree changes as of 2026-12-02).  
> **Note on Working Tree:** `git status` shows 70+ modified tracked files and 20+ untracked files/directories in `src/` on top of commit `b03acd9`. Findings reflect the current workspace state.

---

## 1. OVERVIEW

- **Project name & purpose:** **MESH** (`package.json`: `"name": "mesh"`, `"version": "0.0.9"`), an enterprise Manufacturing Execution System (MES), Quality Management System (QMS), and multi-sector operations platform initially engineered for precision medical device and surgical implant manufacturing (Jayon Surgical Systems — Unit 1, ISO 13485:2016 / 21 CFR Part 11 / 21 CFR Part 820 / CDSCO compliance) (`README.md`, `src/lib/company-profile-store.ts`). It manages the end-to-end shopfloor lifecycle—from patient-specific implant (PSI) case intake, CAD/CAM engineering, raw material & tool crib inventory, supervisor dispatch, CNC/manual machine fleet kiosks, post-processing (deburring, passivation, buffing, laser UDI marking), QC/NCR/QA eDHR release, cleanroom monitoring, packaging, and dispatch—alongside ERP/back-office modules (projects, invoicing, expenses, accounting, timesheets, leave, clients, vendors, chat, mail) and three additional industry "archetype pods" (Events, Apparel/CMT, Hospitality POS).
- **Product type & current stage:** **Web application** (Next.js App Router SPA/SSR hybrid with client-side `localStorage` stores and offline-first sync queue) paired with a **Supabase PostgreSQL + Edge Functions backend schema** (`supabase/`). **Current stage: Prototype / Pre-release Alpha** (`README.md` states `Version: 0.09 (Pre-Release Alpha)`). While the UI is extensive (~42 routes), the Next.js frontend currently runs almost entirely on browser `localStorage` and hardcoded mock data rather than live database reads, authenticated sessions, or server-side persistence.
- **Last meaningful commit date & rough activity level:**
  - **Last commit:** `2026-11-25` (`b03acd9` — `feat(machine-panel): smart interval time auto-formatter, auto-next suggestion, and downtime-aware target quantity reduction`), plus active uncommitted local changes in the working tree.
  - **Activity level:** **High burst / rapid prototyping** — 27 commits total between `2026-10-15` (`f2cfc48`) and `2026-11-25` (`b03acd9`), averaging ~4–5 commits per week over 6 weeks.

---

## 2. TECH STACK

### Core Application Stack
- **Languages:** TypeScript (`^5`, `tsconfig.json`), SQL (PostgreSQL/PLpgSQL in `supabase/migrations/`), CSS (`src/app/globals.css`).
- **Frontend Framework:** Next.js `16.3.3` (App Router, `webpack` bundler configured in `package.json` scripts `--webpack`), React `19.2.8`, `react-dom` `19.2.8`.
- **UI & Styling:** Tailwind CSS `^4` (`@tailwindcss/postcss`), `@base-ui/react` `^1.7.0`, `lucide-react` `^1.34.0`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`, shadcn-style primitives in `src/components/ui/`.
- **Database:** Supabase PostgreSQL (`@supabase/supabase-js` `^2.112.4`, `@supabase/ssr` `^0.12.5`) with `pgvector` extension (`supabase/migrations/002_ai_workflows.sql`). Locally, all frontend stores persist to browser `localStorage`.
- **Auth:** **No real authentication in the Next.js app.** Uses a client-side `OperatorStore` (`src/lib/operator-store.ts`) with hardcoded 4-digit PINs in `localStorage` and a dismissible `KioskGate` PIN modal (`src/components/kiosk/kiosk-gate.tsx`), plus client-side-only route gating (`src/lib/rbac.ts`, `src/components/layout/mesh-shell.tsx`). Supabase Auth (`supabase.auth`) is referenced in SQL RLS policies (`supabase/migrations/005_v6_multitenant.sql`, `009_rls_policies.sql`) but is **never called** in `src/`.
- **Storage:** Browser `localStorage` for all active frontend state and sync queue (`src/lib/sync-engine.ts`). No Supabase Storage / S3 bucket integration exists in `src/` (file inputs like STL/STEP upload in `src/app/engineering/design/page.tsx` only read `file.name` in memory).
- **Hosting / Deployment:** **Unknown / Misconfigured.** `.github/workflows/mesh_deploy.yml` targets Firebase Hosting for a non-existent Flutter `apps/mesh_terminal` web build. Next.js `package.json` runs on port `3001` (`next dev --webpack --port 3001` / `next start --port 3001`). Actual production hosting for the Next.js app is not configured in the repo.
- **CI/CD:** `.github/workflows/mesh_ci.yml` and `.github/workflows/mesh_deploy.yml` exist, but **both are broken/obsolete Flutter monorepo workflows** referencing `mesh/`, `packages/mesh_core_state`, `apps/mesh_terminal`, `apps/mesh_companion`, and `dart run build_runner`—none of which exist in this Next.js repository. No Next.js lint/typecheck/build/test CI workflow exists.

### Third-Party Services & APIs

| Service / API | Used For | Where Referenced | Status in Next.js App | Pricing / Tier |
| :--- | :--- | :--- | :--- | :--- |
| **Supabase** (Postgres, Realtime, Edge Functions, pgvector) | Cloud DB replication (`SyncEngine`), Realtime floor events (`MeshRealtime`), serverless functions | `src/lib/supabase.ts`, `src/lib/sync-engine.ts`, `src/lib/mesh-realtime.ts`, `supabase/` | **Partial** (write-only push + realtime listener; no `.select()` reads or Auth) | Free tier / Paid SaaS (or self-hosted) |
| **OpenAI API** (`gpt-4o-mini`, `text-embedding-ada-002`) | Chat-to-task delegation parsing & CNC maintenance ticket diagnosis + embeddings | `supabase/functions/chat-to-task/index.ts`, `supabase/functions/diagnostic-agent/index.ts` | **Unused by frontend** (Edge Functions only; requires `OPENAI_API_KEY`) | Paid (usage-based) |
| **Firebase Cloud Messaging (FCM)** (`fcm.googleapis.com/fcm/send`) | Push notifications to companion mobile devices | `supabase/functions/push-notify/index.ts` | **Unused by frontend** (Edge Function only; requires `FCM_SERVER_KEY`; uses deprecated legacy FCM HTTP API) | Free tier |
| **Tulip Frontline API** (`api.tulip.co/frontline-api/v3/invoices`) | Billing/cost-breakdown ledger sync from `ledger_sync` table | `supabase/functions/sync-to-tulip/index.ts` | **Unused by frontend** (Edge Function only; requires `TULIP_API_KEY`) | Paid (Enterprise) |
| **Sentry** | Error monitoring (planned in env template) | `.env.example` (`SENTRY_DSN=`) | **Not implemented** (no `@sentry/nextjs` in `package.json` or `src/`) | Free tier / Paid |
| **Zoho Books API** | Accounting invoice/expense sync | `src/lib/accounting-store.ts` (`syncToZoho`) | **Stubbed** (flips local `status` to `"synced"` with no HTTP call) | Paid |
| **Surge (External Portal)** | Upstream commercial order/case ingestion webhook | `src/app/api/bridge/v1/cases/route.ts` | **Partial** (in-memory array only; not connected to stores/DB) | Internal / Custom |

---

## 3. CURRENT FEATURES

> **Strictness note:** Features are marked **Done** only if the full flow works end-to-end in code (including durable persistence). Because **all** frontend modules persist only to browser `localStorage` and initialize from hardcoded mock data (with `SyncEngine` attempting best-effort fire-and-forget writes to Supabase without any cloud reads or user auth), features that depend on multi-user/server persistence, external APIs, or hardware integration are marked **Partial** or **Stub-UI only**. Purely client-side local calculators/generators that complete their stated flow locally are noted accurately.

| Module / Screen | Feature | Status | Key Files | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Auth & Access** | Kiosk PIN Gate & Role Switcher | **Partial** | `src/components/kiosk/kiosk-gate.tsx`, `src/lib/operator-store.ts`, `src/components/layout/profile-switcher-modal.tsx` | Hardcoded plaintext 4-digit PINs in `localStorage`; lock overlay has an `Esc`/close button bypassing login; auto-logs in as Maintenance Lead on cold start. |
| **Auth & Access** | Role-Based Screen Visibility (RBAC) | **Partial** | `src/lib/rbac.ts`, `src/components/layout/mesh-shell.tsx` | Client-side UI gating only; no server/middleware enforcement or API auth. |
| **Core Shell** | Sidebar, Header, Command Palette, Hotkeys | **Done** | `src/components/layout/mesh-sidebar.tsx`, `mesh-header.tsx`, `mesh-command-palette.tsx`, `mesh-shortcuts-dialog.tsx` | Role/archetype-filtered nav, `Cmd/Ctrl+K` palette, `Alt+T/K/D/P/O` shortcuts work end-to-end in UI. |
| **Dashboards** | Home Launchpad, Customizable User Dashboard, Executive Cockpit | **Partial** | `src/app/page.tsx`, `src/app/dashboard/page.tsx`, `src/app/executive/page.tsx`, `src/lib/dashboard-store.ts` | Widgets, OKRs, and timer work locally in `localStorage`; KPIs derive from mock-seeded stores rather than live DB queries. |
| **Production** | Machine Fleet Kiosk & Machine Panel (Runcard Board, Production Log, Downtime, Quality/CAPA, OEE) | **Partial** | `src/app/production/page.tsx`, `src/components/machine-panel/*`, `src/lib/machine-panel-store.ts`, `src/lib/oee-calculator.ts` | Rich local state & live ISO 22400-2 OEE calculation; MQTT telemetry (`machine-telemetry` edge function) is not wired to the UI. |
| **Production** | Work Orders & Runcards (`/orders`) | **Partial** | `src/app/orders/page.tsx`, `src/lib/mesh-store.ts` | Stage progression and runcard creation work in `localStorage` + fire-and-forget `SyncEngine`; no DB read/hydration. |
| **Supervisor** | Shift Roster & Line Clearance (`/supervisor`) | **Partial** | `src/app/supervisor/page.tsx`, `src/lib/supervisor-store.ts`, `src/components/supervisor/*` | Local roster allocation & clearance checklists with `SyncEngine` push. |
| **Engineering** | Bio-Design 3D CAD Review (`/engineering/design`) | **Stub-UI only** | `src/app/engineering/design/page.tsx`, `src/components/cad/cranial-mesh-viewer-3d.tsx` | `<canvas>` renders a synthetic procedural mesh; `.stl`/`.step` file upload only reads `file.name` and fakes a toast. Design freeze updates local `EngineeringStore`. |
| **Engineering** | CAM Setup & G-Code Releases (`/engineering/cam`) | **Partial** | `src/app/engineering/cam/page.tsx`, `src/components/cam/*`, `src/lib/engineering-store.ts` | Local CAM release & G-code modal preview from mock strings; no real file storage or DNC machine transfer. |
| **Engineering** | Engineering Change Notices (`/engineering/ecn`) | **Partial** | `src/app/engineering/ecn/page.tsx`, `src/components/engineering/new-ecn-modal.tsx`, `src/lib/engineering-store.ts` | Local ECN CRUD + `SyncEngine` push. |
| **Quality & Reg** | QC Inspection (FAI) & SPC Chart (`/quality/qc`) | **Partial** | `src/app/quality/qc/page.tsx`, `src/components/qc/spc-control-chart.tsx`, `src/lib/mesh-inspection-actions.ts` | Logs inspections locally + pushes to `inspection_logs` & `audit_logs`; no DB read-back. |
| **Quality & Reg** | NCR Disposition Board (`/quality/ncr`) | **Partial** | `src/app/quality/ncr/page.tsx`, `src/lib/mesh-store.ts` | Local NCR creation/disposition + `SyncEngine` push + Realtime listener. |
| **Quality & Reg** | QA eDHR Batch Release & 21 CFR Part 11 E-Sign (`/quality/qa`) | **Partial** | `src/app/quality/qa/page.tsx`, `src/components/qa/dhr-dossier-modal.tsx`, `src/components/kiosk/e-signature-modal.tsx`, `src/lib/audit-signature.ts` | Generates client-side SHA-256/checksum e-signatures in `localStorage`; does not persist to Supabase `electronic_signatures` table (which requires `step_id` UUID FK). |
| **Quality & Reg** | ISO 13485 Competency Matrix (`/compliance/competency`) | **Partial** | `src/app/compliance/competency/page.tsx`, `src/lib/competency-store.ts` | Local qualification tracking + `SyncEngine` push. |
| **Operations** | Deburring, Cleaning/Passivation, Buffing, Laser Marking | **Partial** | `src/app/operations/*/page.tsx`, `src/lib/operations-store.ts`, `src/components/operations/passivation-modals.tsx` | Local batch/parameter logging + `SyncEngine` push; no hardware/PLC/laser integration. |
| **Cleanroom & Pkg** | Cleanroom Telemetry (`/cleanroom`) & Packaging / ZPL (`/packaging`) | **Partial** | `src/app/cleanroom/page.tsx`, `src/app/packaging/page.tsx`, `src/components/kiosk/kiosk-zpl-modal.tsx` | Generates valid Zebra ZPL-II UDI strings for clipboard copy; printer dispatch & cleanroom sensors are simulated. |
| **Store & Logistics** | Raw Materials, Tooling Crib, Vendors, Dispatch | **Partial** | `src/app/store/*/page.tsx`, `src/app/vendors/page.tsx`, `src/app/dispatch/page.tsx`, `src/lib/inventory-store.ts`, `vendor-store.ts`, `logistics-store.ts` | Local GRN, tool requisitions, vendor directory, and dispatch tracking; no carrier/courier API or scale hardware integration. |
| **Maintenance & Safety** | Preventative Maintenance & LOTO Isolation | **Partial** | `src/app/maintenance/page.tsx`, `src/app/safety/loto/page.tsx`, `src/lib/maintenance-store.ts`, `src/lib/safety-store.ts` | Local breakdown/PM/LOTO workflows; `diagnostic-agent` AI edge function is not connected to UI. |
| **Finance & ERP** | Job Costing (`/costing`), Invoicing & Quotes (`/invoices`), Expenses (`/expenses`) | **Partial** | `src/app/costing/page.tsx`, `src/app/invoices/page.tsx`, `src/app/expenses/page.tsx`, `src/lib/costing-engine.ts`, `invoicing-store.ts`, `expenses-store.ts` | Costing engine, invoice/quote creation, and CSV export work locally; no payment gateway or PDF backend. |
| **Finance & ERP** | Accounting & ERP Bridge (`/accounting`) | **Partial** | `src/app/accounting/page.tsx`, `src/lib/accounting-store.ts`, `src/components/accounting/tally-xml-preview.tsx` | **Tally XML export** builds valid XML vouchers from `InvoicingStore` locally; **Zoho Books sync** is a **Stub-UI only** (mutates local status with no API call). |
| **HR & PM** | People, Timesheets, Time Off, Projects/Kanban, Documents | **Partial** | `src/app/people/page.tsx`, `timesheets/page.tsx`, `time-off/page.tsx`, `projects/page.tsx`, `documents/page.tsx` | Full local CRUD & Kanban/timesheet timers in `localStorage`; no backend persistence or file blob storage for SOP documents. |
| **Clinical & CRM** | Clients CRM (`/clients`), Clinical Cases & PSI (`/clinical`) | **Partial** | `src/app/clients/page.tsx`, `src/app/clinical/page.tsx`, `src/lib/clients-store.ts`, `clinical-store.ts` | Local CRUD & stage advancement; disconnected from `/api/bridge/v1/cases`. |
| **External Bridge** | Surge-to-Mesh Case Ingestion API (`/api/bridge/v1/cases`) | **Broken** (for prod) / **Partial** | `src/app/api/bridge/v1/cases/route.ts` | `POST` validates bearer/header secret (with hardcoded demo fallback) and stores in a volatile **in-memory array** (`globalCasesRegistry`), never writing to Supabase or `MeshStore`. `GET` is completely unauthenticated. |
| **Comms** | Team Chat & Buzz Slash Commands (`/chat`) | **Partial** | `src/app/chat/page.tsx`, `src/lib/chat-store.ts`, `src/lib/chat-agent-dispatcher.ts` | Local channels, threads, and deterministic slash-command cards (`/runcard`, `/machine`, `/ncr`, `/ask`); not connected to Supabase `chat_messages` or `chat-to-task` AI edge function. |
| **Comms** | Company Mail, Calendar & Contacts (`/mail`) | **Stub-UI only** | `src/app/mail/page.tsx`, `src/lib/mail-store.ts`, `src/lib/mail-mock-data.ts` | Local 3-pane mock inbox, calendar, and contacts; no SMTP/IMAP/Exchange/CalDAV/CardDAV integration. |
| **Settings** | Company Setup Wizard, Archetype Toggle, Sync Diagnostics | **Partial** | `src/app/settings/page.tsx`, `src/components/settings/*` | Works locally in `localStorage`; Sync Diagnostics inspects/drains the local `SyncEngine` queue. |
| **Other Pods** | Events (`/events`), Apparel CMT (`/apparel`), Hospitality POS (`/hospitality`) | **Partial** | `src/app/events/page.tsx`, `src/app/apparel/page.tsx`, `src/app/hospitality/page.tsx`, `src/lib/archetype-pods-store.ts` | Interactive local POS cart, run-of-show cues, and CMT stages with `SyncEngine` push; hourly sales chart in Hospitality uses hardcoded arrays. |

---

## 4. DATA MODEL

### Main Entities & Relationships (Supabase Migrations + Frontend Types)
- **Missing Base Schema:** `supabase/migrations/` starts at `002_ai_workflows.sql`; **`001_*.sql` is missing**. Tables referenced by foreign keys, triggers, and RLS policies (`work_tasks`, `task_steps`, `profiles`, `inventory`, `tools`, `tenant_config`, `audit_ledger`) have no `CREATE TABLE` definitions in the repo.
- **Core Operational & AI Tables (`002_ai_workflows.sql`, `003_audit_ledger.sql`):**
  - `chat_messages` (scoped by `tenant_id`, `station_id`, `ai_metadata JSONB`)
  - `maintenance_tickets` (`machine_id`, `severity`, `status`, `ai_diagnosis JSONB`) → `maintenance_embeddings` (`ticket_id` FK, `vector(1536)` for pgvector similarity search)
  - `material_inventory`, `velocity_events` (`task_id` → `work_tasks`, `step_id` → `task_steps`)
  - `audit_logs` (immutable via `audit_logs_immutable` trigger; populated by `process_audit_log()` triggers on `work_tasks`, `task_steps`, `profiles`, `chat_messages`, `maintenance_tickets`, `electronic_signatures`)
  - `electronic_signatures` (`step_id` → `task_steps`, `signature_type` in `pin|biometric|rfid`, `meaning`)
  - `machine_telemetry` (`machine_id`, `event_type`, `payload JSONB`, realtime-enabled)
- **Production, QMS, Tooling & Safety Tables (`004_v4_v5_tables.sql`, `005_v6_multitenant.sql`):**
  - `inspection_logs`, `ncr_records`, `ledger_sync` (Tulip billing sync), `cleaning_batches` ↔ `cleaning_batch_runcards`, `tool_inventory`, `calibration_logs`, `ecn_records`, `incidents`, `loto_records`, `training_records`.
  - Migration `005` adds `tenant_id UUID NOT NULL` to these 11 tables.
- **Multi-Sector Pod & Mobile Push Tables (`006_push_subscriptions.sql`, `007_pod_tables.sql`, `008_pod_p0_tables.sql`):**
  - `push_subscriptions` (FCM tokens per `tenant_id`, `employee_id`)
  - `operators`, `run_of_show_cues`, `roster_entries`, `vendor_routing_records`, `tech_packs`, `cmt_stages`, `creator_portal_requests`, `costing_entries`, `sample_requests`, `pos_orders`, `shift_handoffs`, `inventory_pulls`, `budget_lines`, `stock_items`, `checklist_items`.
- **Frontend-only Entities (No SQL tables in `supabase/migrations/`):**
  - `runcards`, `machines`, `machine_faults`, `item_requests`, `cam_programs`, `design_reviews`, `raw_material_lots`, `tool_items`, `logistics_orders`, `deburring_logs`, `cleaning_logs`, `buffing_logs`, `laser_logs`, `cleanroom_logs`, `shift_roster`, `line_clearance`, `company_profile`, `competency_records` are pushed by `SyncEngine.enqueueOrPush()` (`src/lib/*-store.ts`), even though several of those exact table names do not exist in `supabase/migrations/`.

### Where User & Sensitive Data Is Stored
- **Clinical / Patient-Related Data (PHI-adjacent):** `patientRefId`, `surgeonEmail`, `hospitalName`, `procedureType`, `dicomScanDate`, `plannedSurgeryDate` are stored in **unencrypted browser `localStorage`** (`src/lib/clinical-store.ts`, `src/lib/clinical-mock-data.ts`) and in **in-memory server state** (`patient_ref` in `src/app/api/bridge/v1/cases/route.ts`).
- **Operator Credentials & PII:** Operator names, badge IDs, roles, and **plaintext 4-digit PINs** are stored in `src/lib/operator-store.ts` and `localStorage` (`mesh_operators_roster_v2`).
- **Financial & Tax Data:** Company `gstin`, client details, invoices, expenses, and accounting exports are stored in `localStorage` (`src/lib/company-profile-store.ts`, `invoicing-store.ts`, `expenses-store.ts`, `accounting-store.ts`).

### Encryption, RLS, and Access Controls
- **Client-side encryption:** **None.** `localStorage` data is plaintext JSON. `src/lib/audit-signature.ts` computes SHA-256 digests (`crypto.subtle.digest`) or fallback checksums for e-signature records, not data-at-rest encryption.
- **Database RLS:** Enabled in `005_v6_multitenant.sql`, `006_push_subscriptions.sql`, and `009_rls_policies.sql` using `tenant_id` isolation (`current_tenant_id()` or `auth.jwt() ->> 'tenant_id'`).
- **Effective Access Control:** **Broken/Inactive in Next.js.** Because the Next.js app never authenticates users with Supabase Auth (no JWT claims), any live Supabase query using the anon key against RLS-protected tables will either fail/be rejected or (if RLS is disabled on unmigrated tables) be unprotected. Frontend RBAC (`src/lib/rbac.ts`) is purely cosmetic.

---

## 5. WHAT IS BUILT IN-HOUSE VS BORROWED

### Built In-House (Worth Reusing)
- **ISO 22400-2 Pure OEE Calculation Engine (`src/lib/oee-calculator.ts`):** Clean, side-effect-free `calculateShiftOEE()` handling multi-part shifts, 9-category downtime aggregation, and Availability/Performance/Quality math with zero-division guards.
- **Offline-First Write Queue (`src/lib/sync-engine.ts`):** Bounded `localStorage` queue (`MAX_QUEUE_SIZE = 250`), automatic online/offline drain, and 5-retry dead-letter handling. (Needs auth + conflict resolution to be production-grade.)
- **21 CFR Part 11 Signature & Immutable Audit Pattern (`src/lib/audit-signature.ts`, `supabase/migrations/003_audit_ledger.sql`):** Web Crypto SHA-256 digest factory paired with PostgreSQL `BEFORE UPDATE OR DELETE` immutability triggers (`audit_logs_immutable`).
- **Tally XML Voucher Generator (`src/lib/accounting-store.ts`):** Escaped XML envelope generator (`generateTallyXml()`) mapping invoices and Indian GST (`Output IGST 12%`) into Tally-importable sales vouchers.
- **Zebra ZPL-II GS1 UDI Label Generator (`src/components/kiosk/kiosk-zpl-modal.tsx`):** Parameterized ZPL-II barcode template with GS1 DataMatrix (`^BXN`) and AI fields `(01)`, `(17)`, `(10)`, `(21)`.
- **Job Costing & Scrap Valuation Engine (`src/lib/costing-engine.ts`):** Reactive WIP and gross-margin calculator factoring NCR scrap overhead.
- **Multi-Archetype / RBAC Shell Pattern (`src/lib/rbac.ts`, `src/lib/home-module-data.ts`):** Configurable industry-pod visibility combined with role scoping.

### Generic / Bought / Swappable
- **UI Primitives & Icons:** Tailwind CSS v4, `@base-ui/react`, `lucide-react`, `class-variance-authority`, shadcn-style components (`src/components/ui/*`).
- **Backend Platform:** Supabase (Auth, Postgres, Realtime, Edge Functions, pgvector).
- **AI / LLM & Embeddings:** OpenAI `gpt-4o-mini` and `text-embedding-ada-002` in `supabase/functions/` (easily swappable to Gemini/Anthropic/local models via the same fetch wrapper).
- **Push Notifications & ERP Sync:** Legacy FCM HTTP API (`push-notify`) and Tulip API (`sync-to-tulip`)—both standard REST integrations that can be swapped (FCM legacy API should be replaced with FCM v1).

---

## 6. GAPS AND RISKS

### Production Launch Blockers
1. **No Real Authentication or Server-Side Authorization:** `OperatorStore` (`src/lib/operator-store.ts`) uses hardcoded plaintext PINs (`1234`, `0000`, `9999`, `2222`, `3333`, `1111`, `8888`), auto-logs in on load, and `KioskGate` (`src/components/kiosk/kiosk-gate.tsx`) can be closed with `Esc`/X without authenticating. `MeshShell` (`src/components/layout/mesh-shell.tsx`) only hides UI routes client-side.
2. **No Authoritative Backend Reads:** `src/` has **zero** `.select()` queries to Supabase (`rg "\.select\(" src/` returned 0 matches). All data resets to mock data on a new browser/device; `localStorage` is the sole source of truth.
3. **Unauthenticated & Volatile Bridge API:** `GET /api/bridge/v1/cases` (`src/app/api/bridge/v1/cases/route.ts`) exposes `patient_ref`, `surgeon_name`, and `hospital` with **no authentication**. `POST` stores cases in an in-memory array (`globalCasesRegistry`) that vanishes on server restart/serverless cold start.
4. **Hardcoded Fallback Secret:** `src/app/api/bridge/v1/cases/route.ts:5` falls back to `"mesh-surge-bridge-demo-key-2026"` if `MESH_BRIDGE_SECRET` is unset.
5. **Broken CI/CD Workflows:** `.github/workflows/mesh_ci.yml` and `mesh_deploy.yml` run Flutter/Dart commands against non-existent directories, providing zero CI validation for Next.js.
6. **Zero Automated Tests:** No `*.test.*` or `*.spec.*` files exist anywhere in `src/`, and `package.json` has no `test` script.
7. **No Monitoring or Backups:** `SENTRY_DSN` is in `.env.example`, but Sentry is not installed or initialized. No backup/retention policy exists for `localStorage`-only data.
8. **Regulatory & Legal Compliance Gaps:**
   - **ISO 13485 / 21 CFR Part 11:** Client-side-only e-signatures with no re-authentication against a server identity provider, no immutable server-side eDHR storage, and unverified file uploads do not satisfy 21 CFR Part 11 or ISO 13485 electronic record controls.
   - **DPDP Act (India) / Healthcare Privacy:** Patient references (`patientRefId`), surgeon emails, and operator data are stored unencrypted in `localStorage` with no consent management, data minimization, or audit of reads.
   - **GST / Financial Compliance:** `accounting-store.ts` hardcodes `Output IGST 12%` in Tally XML without CGST/SGST intra-state vs IGST inter-state logic, HSN/SAC codes, or e-Invoicing (IRN/QR) support.

### Technical Debt, Schema Mismatches & Fragile Areas
- **Missing `001` Migration:** `supabase/migrations/` begins at `002_ai_workflows.sql`; core tables (`work_tasks`, `task_steps`, `profiles`, `inventory`, `tools`, `tenant_config`, `audit_ledger`) are missing from migrations.
- **Schema vs. Frontend Table Drift:** `SyncEngine.enqueueOrPush()` targets ~25 table names (e.g., `runcards`, `machines`, `cam_programs`, `raw_material_lots`, `deburring_logs`) that do **not** exist in `supabase/migrations/`, and sends camelCase payloads to snake_case SQL tables.
- **RLS Policy / Type Bugs:** `supabase/migrations/006_push_subscriptions.sql` redefines `public.current_tenant_id()` differently from `005_v6_multitenant.sql`, and `009_rls_policies.sql` compares `UUID` `tenant_id` columns to `TEXT` `(auth.jwt() ->> 'tenant_id')` without casting.
- **Deprecated External APIs:** `supabase/functions/push-notify/index.ts` uses the deprecated FCM legacy HTTP endpoint (`https://fcm.googleapis.com/fcm/send` with `FCM_SERVER_KEY`).
- **Large Uncommitted Working Tree:** 70+ modified and 20+ untracked files are uncommitted on `main`, creating high merge/regression risk.
- **CSP `'unsafe-eval'` & `'unsafe-inline'`:** `next.config.ts` permits `'unsafe-eval'` and `'unsafe-inline'` in `script-src`, weakening XSS protection—especially risky given `localStorage` storage of sensitive data.
- **TODO/FIXME Comments:** None found in `src/` or `supabase/` (`rg "TODO|FIXME|XXX|HACK"` returned 0 matches).

---

## 7. ROADMAP

### Planned Features Found in Docs / Schema / Edge Functions
- **Flutter Companion Mobile App Push Alerts** (`supabase/functions/push-notify/index.ts`, `006_push_subscriptions.sql`) — *Note: companion app is not in this repo.*
- **AI Chat-to-Task & Predictive Maintenance Diagnostics** (`supabase/functions/chat-to-task/index.ts`, `diagnostic-agent/index.ts`, `velocity-monitor/index.ts`).
- **Tulip Billing Ledger Sync** (`supabase/functions/sync-to-tulip/index.ts`).
- **Sentry Error Monitoring** (`.env.example`).
- **Zoho Books API Integration** (`src/lib/accounting-store.ts`).

### Prioritized Roadmap (Now / Next / Later)

#### Now (Next 2 Weeks)
- **Commit/triage uncommitted working-tree changes & fix CI/CD** — Replace Flutter `.github/workflows/*.yml` with Next.js `tsc --noEmit`, `eslint`, and `next build` checks. *(Effort: S)*
- **Remove hardcoded secrets & lock down `/api/bridge/v1/cases`** — Require `MESH_BRIDGE_SECRET` with no fallback; add auth to `GET`; persist ingested cases to Supabase. *(Effort: S)*
- **Reconstruct missing `001` base migration & align frontend `SyncEngine` table/column schemas** — Ensure every table written by `src/lib/*-store.ts` exists in `supabase/migrations/` and fix `009_rls_policies.sql` UUID/TEXT casts. *(Effort: M)*
- **Implement real Supabase Auth + server-side RBAC** — Replace `OperatorStore` plaintext PIN auto-login and dismissible `KioskGate` with Supabase Auth (email/SSO + hashed PIN kiosk unlock) and Next.js server/middleware route protection. *(Effort: L)*

#### Next (1–3 Months)
- ***(Inferred)*** **Replace `localStorage`-first stores with Supabase queries + TanStack Query/SSR hydration** — Read authoritative state from Postgres while keeping `SyncEngine` for offline resilience. *(Effort: L)*
- ***(Inferred)*** **Wire existing Supabase Edge Functions into the Next.js UI** — Connect `/chat` to `chat-to-task`, `/maintenance` to `diagnostic-agent`, and `/accounting` to `sync-to-tulip` (or remove unused Edge Functions). *(Effort: M)*
- ***(Inferred)*** **Real File/Blob Storage for CAD, MTCs, and eDHRs** — Integrate Supabase Storage/S3 for `.stl`/`.step` files, Mill Test Certificates, and SOP PDFs, plus real client-side STL parsing (e.g., Three.js) in `CranialMeshViewer3D`. *(Effort: M)*
- ***(Inferred)*** **Add unit & E2E test suite + Sentry** — Unit-test `oee-calculator.ts`, `costing-engine.ts`, `audit-signature.ts`, and `sync-engine.ts`; add Playwright smoke tests for critical MES flows and wire `SENTRY_DSN`. *(Effort: M)*
- ***(Inferred)*** **Compliance hardening (GST + 21 CFR Part 11 + DPDP)** — Add CGST/SGST/IGST & HSN support in invoicing/Tally XML; enforce server-verified re-auth on e-signatures; remove PHI from `localStorage`. *(Effort: L)*

#### Later (3+ Months)
- ***(Inferred)*** **Real Machine/Hardware Integrations** — Connect MQTT/OPC-UA gateway to `machine-telemetry`, network Zebra printer driver for ZPL labels, and cleanroom IoT sensor ingestion. *(Effort: L)*
- ***(Inferred)*** **Real Email/Calendar & Zoho Books Integrations (or remove stubs)** — Either connect `/mail` to IMAP/SMTP/Graph API and `syncToZoho()` to Zoho Books OAuth, or decouple non-core modules into separate tools. *(Effort: L)*
- **Upgrade `push-notify` from deprecated FCM legacy HTTP to FCM HTTP v1 API** (if mobile companion is still active). *(Effort: S)*

---

## 8. DEPENDENCIES ON OTHER PROJECTS

- **Surge (Commercial Customer & Order Portal):** Explicitly documented in `README.md` as a separate, decoupled repository/backend communicating via REST & webhooks (`src/app/api/bridge/v1/cases/route.ts`). Overlaps on **case/order data**, **hospital/surgeon/patient references**, and **status webhooks**.
- **Legacy / Sibling Flutter Monorepo (`mesh_terminal` & `mesh_companion`):** Evidence in `.github/workflows/mesh_ci.yml`, `mesh_deploy.yml`, `supabase/migrations/004_v4_v5_tables.sql` (comments about Drift wasm), and `supabase/functions/push-notify/index.ts` shows this Next.js app shares the Supabase backend schema with (or was ported from) a Flutter monorepo.
- **Ever Gauzy / External ERP Concepts:** Commit `be0d6f2` and `4b6c8b2` indicate ERP modules (leave, quotations, vendor directory, OKRs, timesheets, invoicing) were integrated alongside MES, creating potential overlap if the company also uses Zoho Books, Tally, or another HR/CRM tool.
- **Tulip Frontline:** `supabase/functions/sync-to-tulip/index.ts` depends on Tulip's `/v3/invoices` API for billing ledger sync.

---

## 9. TOP 5 PRIORITIES

1. **Implement real authentication & server-side RBAC (`OperatorStore` / `KioskGate` / Supabase Auth)** — Currently anyone can dismiss the PIN modal, auto-login as Maintenance Lead, or read plaintext PINs and PHI from `localStorage`.
2. **Unify the database schema and switch stores from mock/`localStorage` to Supabase reads** — Missing `001` migration and mismatched `SyncEngine` table names mean cloud persistence and multi-user sync do not actually work.
3. **Secure and persist `/api/bridge/v1/cases`** — Removes a hardcoded fallback secret, closes an unauthenticated `GET` endpoint exposing patient/hospital references, and prevents data loss from in-memory storage.
4. **Fix CI/CD workflows and add automated tests for core engines** — Current GitHub Actions fail/target a non-existent Flutter repo, leaving Next.js builds, types, and OEE/costing math completely unverified.
5. **Decide scope: trim stubbed modules or wire them to real backends** — Modules like `/mail`, Zoho sync, and `.stl`/`.step` CAD parsing are currently UI illusions that create regulatory and user-trust risk if shipped as-is.

---

## 10. QUESTIONS FOR THE FOUNDER

1. **Is the Flutter monorepo (`mesh_terminal` / `mesh_companion`) still active alongside this Next.js app, or has it been deprecated in favor of Next.js?** (Determines whether to delete the Flutter CI/CD workflows and FCM `push-notify` function.)
2. **Where is the missing `001` base Supabase migration, and is there a live Supabase project currently provisioned?**
3. **Which modules are required for v1 launch—specifically, are the Events, Apparel, Hospitality pods, and internal Mail client meant to ship to Jayon Surgical Systems, or should they be stripped/feature-flagged?**
4. **What is the exact API contract and hosting/auth setup for the upstream `Surge` portal?**
5. **Are you targeting formal ISO 13485 / 21 CFR Part 11 / CDSCO audit certification for Mesh at launch, or is v1 an internal operational tracker?** (Determines whether server-side e-signature re-auth, immutable PDF eDHRs, and validation documentation are launch blockers.)
6. **Where will the Next.js app be hosted (Vercel, self-hosted Docker/Node, etc.)?**

---

## Confidence Note

- **Well-supported by evidence:** Overview, Tech Stack, Current Features, Built In-House vs Borrowed, Gaps & Risks, and Dependencies on Other Projects—all directly verified by reading `package.json`, `README.md`, `next.config.ts`, `.env.example`, `.github/workflows/*`, `supabase/migrations/*`, `supabase/functions/*`, `src/app/api/bridge/v1/cases/route.ts`, `src/lib/*`, and representative pages/components, plus repository-wide `rg` searches for `.select(`, `fetch(`, `supabase.auth`, `functions.invoke`, `SyncEngine.enqueueOrPush`, `TODO|FIXME`, and test files.
- **Weaker / Partial:**
  - *Database `001` base schema:* Cannot be directly inspected because `001_*.sql` is absent from `supabase/migrations/`.
  - *Production hosting & live Supabase/Surge environments:* Marked "Unknown" where not present in configs or `.env.example`.
  - *Granular UI edge cases across all 42 routes:* Representative pages and all shared stores/APIs were inspected, and global `rg` searches confirmed no hidden backend/fetch calls in the remaining pages, though not every single UI modal in every route was read line-by-line.
