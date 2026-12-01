-- Run after the existing TECH VAULT Supabase schema.
create table if not exists public.analytics_events (
 id uuid primary key default gen_random_uuid(),
 event_name text not null check(event_name in ('page_view','product_view','product_click','add_to_cart','begin_checkout','category_filter')),
 visitor_id text not null,
 session_id text not null,
 page_path text,
 product_id integer,
 product_name text,
 device_type text,
 referrer text,
 source text,
 timezone text,
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists analytics_events_created_at_idx on public.analytics_events(created_at desc);
create index if not exists analytics_events_name_created_idx on public.analytics_events(event_name,created_at desc);
create index if not exists analytics_events_product_idx on public.analytics_events(product_id,event_name);
alter table public.analytics_events enable row level security;
drop policy if exists "Public can record anonymous analytics" on public.analytics_events;
create policy "Public can record anonymous analytics" on public.analytics_events for insert to anon,authenticated with check (
 event_name in ('page_view','product_view','product_click','add_to_cart','begin_checkout','category_filter')
 and length(visitor_id) between 10 and 80 and length(session_id) between 10 and 80
);
drop policy if exists "Admins read analytics" on public.analytics_events;
create policy "Admins read analytics" on public.analytics_events for select to authenticated using (public.is_admin());
-- Do not enable public select/update/delete policies on analytics.
