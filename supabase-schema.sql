-- RHportfolio Supabase PostgreSQL Schema & Row-Level Security (RLS)
-- Paste and run this file in your Supabase Dashboard -> SQL Editor.

create table if not exists public.portfolio_config (
  id text primary key,
  data jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id text primary key,
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 160),
  service_title text not null check (char_length(service_title) between 1 and 120),
  budget text not null check (char_length(budget) between 1 and 120),
  message text not null check (char_length(message) between 2 and 2000),
  status text not null default 'new' check (status in ('new', 'reviewed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inquiries_created_at_idx
  on public.inquiries (created_at desc);

alter table public.portfolio_config enable row level security;
alter table public.inquiries enable row level security;

-- Public read of published portfolio config
drop policy if exists "Public can read main portfolio config" on public.portfolio_config;
create policy "Public can read main portfolio config"
  on public.portfolio_config
  for select
  to anon, authenticated
  using (id = 'main');

-- Strict owner-only CMS writes (ff01611165083@gmail.com)
drop policy if exists "Owner can insert portfolio config" on public.portfolio_config;
create policy "Owner can insert portfolio config"
  on public.portfolio_config
  for insert
  to authenticated
  with check (
    id = 'main'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ff01611165083@gmail.com'
  );

drop policy if exists "Owner can update portfolio config" on public.portfolio_config;
create policy "Owner can update portfolio config"
  on public.portfolio_config
  for update
  to authenticated
  using (
    id = 'main'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ff01611165083@gmail.com'
  )
  with check (
    id = 'main'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ff01611165083@gmail.com'
  );

drop policy if exists "Owner can delete portfolio config" on public.portfolio_config;
create policy "Owner can delete portfolio config"
  on public.portfolio_config
  for delete
  to authenticated
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'ff01611165083@gmail.com'
  );

-- Visitors can submit new client inquiries
drop policy if exists "Public can submit new inquiries" on public.inquiries;
create policy "Public can submit new inquiries"
  on public.inquiries
  for insert
  to anon, authenticated
  with check (status = 'new');

-- Strict owner-only inbox reads, status updates, and deletion
drop policy if exists "Owner can read inquiries" on public.inquiries;
create policy "Owner can read inquiries"
  on public.inquiries
  for select
  to authenticated
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'ff01611165083@gmail.com'
  );

drop policy if exists "Owner can update inquiries" on public.inquiries;
create policy "Owner can update inquiries"
  on public.inquiries
  for update
  to authenticated
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'ff01611165083@gmail.com'
  )
  with check (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'ff01611165083@gmail.com'
    and status in ('new', 'reviewed', 'archived')
  );

drop policy if exists "Owner can delete inquiries" on public.inquiries;
create policy "Owner can delete inquiries"
  on public.inquiries
  for delete
  to authenticated
  using (
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'ff01611165083@gmail.com'
  );
