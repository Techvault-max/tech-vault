-- TECH VAULT database schema. Run in Supabase SQL Editor.
-- Enable RLS. Authenticated users are admins only after you manually create their profile row with role='admin'.
create extension if not exists pgcrypto;
create table if not exists public.profiles (id uuid primary key references auth.users(id) on delete cascade, role text not null default 'customer' check (role in ('admin','customer')), created_at timestamptz not null default now());
create table if not exists public.products (id uuid primary key default gen_random_uuid(), name text not null, category text not null, description text, price_pkr numeric(12,2) not null default 0 check(price_pkr>=0), stock_qty integer not null default 0 check(stock_qty>=0), image_url text, active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.customers (id uuid primary key default gen_random_uuid(), full_name text not null, email text, phone text, address text, created_at timestamptz not null default now());
create table if not exists public.orders (id uuid primary key default gen_random_uuid(), order_number text unique not null default ('TV-' || upper(substr(encode(gen_random_bytes(5),'hex'),1,10))), customer_id uuid references public.customers(id) on delete set null, customer_name text not null, email text, phone text not null, shipping_address text not null, subtotal numeric(12,2) not null default 0, delivery_fee numeric(12,2) not null default 0, total numeric(12,2) not null default 0, payment_method text not null default 'COD', payment_status text not null default 'unpaid', status text not null default 'pending' check(status in ('pending','confirmed','processing','shipped','delivered','cancelled')), created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade, product_id uuid references public.products(id) on delete set null, product_name text not null, unit_price numeric(12,2) not null, quantity integer not null check(quantity>0), line_total numeric(12,2) not null);
create schema if not exists private;
create or replace function private.is_admin() returns boolean language sql stable security definer set search_path='' as $ select exists(select 1 from public.profiles where id=(select auth.uid()) and role='admin') $;
revoke all on function private.is_admin() from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles for all to authenticated using (private.is_admin()) with check (public.is_admin());
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products for select to anon,authenticated using (active=true);
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins manage customers" on public.customers;
create policy "Admins manage customers" on public.customers for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders" on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins manage order items" on public.order_items;
create policy "Admins manage order items" on public.order_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- Do not expose service_role keys in frontend code. Order placement should later be implemented via a validated server-side Edge Function.
