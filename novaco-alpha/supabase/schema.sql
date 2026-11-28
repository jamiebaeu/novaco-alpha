-- NOVACO initial schema. Run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name text,
  bio text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  brand text,
  description text,
  image_url text,
  affiliate_url text not null,
  category text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint affiliate_url_http check (affiliate_url ~* '^https?://')
);

create table if not exists public.product_clicks (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  referrer text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists products_creator_status_idx on public.products(creator_id, status, sort_order);
create index if not exists clicks_creator_created_idx on public.product_clicks(creator_id, created_at desc);
create index if not exists clicks_product_created_idx on public.product_clicks(product_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_clicks enable row level security;

-- Public creator profile lookup powers /[username].
create policy "Profiles are publicly readable" on public.profiles
  for select using (true);
create policy "Creators can insert own profile" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "Creators can update own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Published products are public; creators manage only their own products.
create policy "Published products are publicly readable" on public.products
  for select using (status = 'published' or auth.uid() = creator_id);
create policy "Creators can insert own products" on public.products
  for insert to authenticated with check (auth.uid() = creator_id);
create policy "Creators can update own products" on public.products
  for update to authenticated using (auth.uid() = creator_id) with check (auth.uid() = creator_id);
create policy "Creators can delete own products" on public.products
  for delete to authenticated using (auth.uid() = creator_id);

-- Clicks are visible only to the creator who owns the clicked product.
create policy "Creators can read own clicks" on public.product_clicks
  for select to authenticated using (auth.uid() = creator_id);
create policy "Visitors can record product clicks" on public.product_clicks
  for insert with check (
    exists (
      select 1 from public.products p
      where p.id = product_id
        and p.creator_id = creator_id
        and p.status = 'published'
    )
  );

-- Create a starter creator profile whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  candidate text;
begin
  candidate := lower(regexp_replace(split_part(coalesce(new.email, 'creator'), '@', 1), '[^a-z0-9_]', '', 'g'));
  if length(candidate) < 3 then candidate := 'creator'; end if;
  candidate := left(candidate, 24);
  insert into public.profiles (id, username, display_name)
  values (new.id, candidate || '_' || substr(new.id::text, 1, 5), split_part(coalesce(new.email, 'Creator'), '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
