-- =============================================================================
-- Skema Database Sistem Informasi Pramuka SMKN 1 Soreang
-- Ambalan Ki Hajar Dewantara & R.A Kartini
-- Jalankan file ini di Supabase SQL Editor.
-- =============================================================================

create extension if not exists "pgcrypto";

-- Enum jenis role admin dan jenis ambalan
do $$
begin
  if not exists (select 1 from pg_type where typname = 'admin_role') then
    create type public.admin_role as enum ('pembina', 'pengurus');
  end if;

  if not exists (select 1 from pg_type where typname = 'ambalan_type') then
    create type public.ambalan_type as enum ('Ki Hajar', 'R.A Kartini');
  end if;
end $$;

-- 1. Tabel profiles (terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role public.admin_role not null default 'pengurus',
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Trigger otomatis membuat row profiles saat user baru dibuat di Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    case
      when new.raw_user_meta_data ->> 'role' = 'pembina' then 'pembina'::public.admin_role
      else 'pengurus'::public.admin_role
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Tabel news (Berita & Pengumuman)
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  content text not null,
  image_url text,
  published_at timestamptz not null default now(),
  author_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_news_published_at on public.news (published_at desc);
create index if not exists idx_news_slug on public.news (slug);

-- 3. Tabel events (Jadwal / Agenda Kegiatan)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date_start timestamptz not null,
  date_end timestamptz not null,
  location text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_date_range_check check (date_end >= date_start)
);

create index if not exists idx_events_date_start on public.events (date_start asc);

-- 4. Tabel gallery (Galeri Foto Kegiatan & Prestasi)
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  storage_path text,
  caption text not null default '',
  category text not null default 'kegiatan' check (category in ('kegiatan', 'prestasi')),
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.gallery
  add column if not exists category text not null default 'kegiatan'
  check (category in ('kegiatan', 'prestasi'));

create index if not exists idx_gallery_created_at on public.gallery (created_at desc);
create index if not exists idx_gallery_category on public.gallery (category, created_at desc);

-- 5. Tabel board_members (Struktur Pengurus)
create table if not exists public.board_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position text not null,
  ambalan_type public.ambalan_type not null,
  photo_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_board_members_ambalan on public.board_members (ambalan_type, sort_order asc, name asc);

-- 6. Fungsi anti-sleep ping (SELECT 1)
create or replace function public.ping()
returns integer
language sql
stable
security definer
as $$
  select 1;
$$;

grant execute on function public.ping() to anon, authenticated;

-- 7. Helper cek apakah user saat ini terdaftar sebagai admin (pembina/pengurus)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('pembina', 'pengurus')
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- 8. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.news enable row level security;
alter table public.events enable row level security;
alter table public.gallery enable row level security;
alter table public.board_members enable row level security;

-- Public read access
drop policy if exists "Public can read profiles" on public.profiles;
create policy "Public can read profiles" on public.profiles
  for select using (true);

drop policy if exists "Authenticated can update own profile" on public.profiles;
create policy "Authenticated can update own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Public can read news" on public.news;
create policy "Public can read news" on public.news
  for select using (true);

drop policy if exists "Authenticated can manage news" on public.news;
create policy "Authenticated can manage news" on public.news
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read events" on public.events;
create policy "Public can read events" on public.events
  for select using (true);

drop policy if exists "Authenticated can manage events" on public.events;
create policy "Authenticated can manage events" on public.events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read gallery" on public.gallery;
create policy "Public can read gallery" on public.gallery
  for select using (true);

drop policy if exists "Authenticated can manage gallery" on public.gallery;
create policy "Authenticated can manage gallery" on public.gallery
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read board_members" on public.board_members;
create policy "Public can read board_members" on public.board_members
  for select using (true);

drop policy if exists "Authenticated can manage board_members" on public.board_members;
create policy "Authenticated can manage board_members" on public.board_members
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 9. Storage bucket "gallery" (publik baca, hanya admin upload/hapus)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view gallery images" on storage.objects;
create policy "Public can view gallery images" on storage.objects
  for select using (bucket_id = 'gallery');

drop policy if exists "Authenticated can upload gallery images" on storage.objects;
create policy "Authenticated can upload gallery images" on storage.objects
  for insert to authenticated with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "Authenticated can delete gallery images" on storage.objects;
create policy "Authenticated can delete gallery images" on storage.objects
  for delete to authenticated using (bucket_id = 'gallery' and public.is_admin());
