-- Portfolio schema. Run in the Supabase SQL editor (or `supabase db push`).

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  client text not null default '',
  date date,
  categories text[] not null default '{}',
  tools text[] not null default '{}',
  cover_url text,
  gallery jsonb not null default '[]',
  video_url text,
  link_url text,
  size text not null default 'md' check (size in ('sm','md','lg')),
  art text check (art in ('a1','a2','a3','a4')),
  featured boolean not null default false,
  published boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists works_touch on public.works;
create trigger works_touch before update on public.works
  for each row execute function public.touch_updated_at();

-- Newer Supabase projects don't expose new tables to the API automatically.
-- RLS (below) is what actually restricts writes to admins.
grant usage on schema public to anon, authenticated;
grant select on public.works to anon, authenticated;
grant insert, update, delete on public.works to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.works enable row level security;
alter table public.admins enable row level security;

drop policy if exists "public reads published" on public.works;
create policy "public reads published" on public.works for select
  using (published = true or public.is_admin());
drop policy if exists "admins insert" on public.works;
create policy "admins insert" on public.works for insert with check (public.is_admin());
drop policy if exists "admins update" on public.works;
create policy "admins update" on public.works for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins delete" on public.works;
create policy "admins delete" on public.works for delete using (public.is_admin());
drop policy if exists "admins read admins" on public.admins;
create policy "admins read admins" on public.admins for select using (user_id = auth.uid());

-- Storage bucket for cover images and galleries
insert into storage.buckets (id, name, public) values ('works', 'works', true)
  on conflict (id) do nothing;
drop policy if exists "public read works bucket" on storage.objects;
create policy "public read works bucket" on storage.objects for select using (bucket_id = 'works');
drop policy if exists "admins write works bucket" on storage.objects;
create policy "admins write works bucket" on storage.objects for insert with check (bucket_id = 'works' and public.is_admin());
drop policy if exists "admins update works bucket" on storage.objects;
create policy "admins update works bucket" on storage.objects for update using (bucket_id = 'works' and public.is_admin());
drop policy if exists "admins delete works bucket" on storage.objects;
create policy "admins delete works bucket" on storage.objects for delete using (bucket_id = 'works' and public.is_admin());
