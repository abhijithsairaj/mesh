-- Phase 11 — Push notification subscriptions
-- Stores FCM device tokens registered by mesh_companion instances.
-- The push-notify edge function reads this table to fan out alerts.

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  employee_id text not null,
  fcm_token text not null,
  platform text not null check (platform in ('ios', 'android')),
  device_model text,
  app_version text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Token uniqueness: one row per (tenant, employee, token)
create unique index if not exists push_subscriptions_token_uk
  on public.push_subscriptions (tenant_id, employee_id, fcm_token);

-- Active subscription lookup is the hot path — the edge function
-- always queries WHERE active = true.
create index if not exists push_subscriptions_active_idx
  on public.push_subscriptions (tenant_id, employee_id)
  where active = true;

-- Tenant isolation — mirrors the v6 pattern.
create or replace function public.current_tenant_id() returns uuid
language sql stable as $$
  select nullif(
    coalesce(
      current_setting('request.jwt.claim.tenant_id', true),
      current_setting('app.current_tenant_id', true)
    ),
    ''
  )::uuid
$$;

alter table public.push_subscriptions enable row level security;

drop policy if exists push_subscriptions_tenant_isolation on public.push_subscriptions;
create policy push_subscriptions_tenant_isolation
  on public.push_subscriptions
  for all
  using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());
