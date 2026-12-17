
-- MY DIGITAL FOOTPRINT: Bangladesh Map Manager
-- Additive migration only. Does not alter or delete existing website tables.
create extension if not exists pgcrypto;

create table if not exists public.mdf_tourist_places (
  id uuid primary key default gen_random_uuid(),
  division_name text not null,
  district_name text not null,
  name text not null,
  description text not null default '',
  location text not null default '',
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mdf_tourist_albums (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.mdf_tourist_places(id) on delete cascade,
  title text not null,
  description text not null default '',
  cover_media_id uuid,
  visit_date date,
  visit_notes text not null default '',
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mdf_tourist_media (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.mdf_tourist_albums(id) on delete cascade,
  title text not null,
  description text not null default '',
  media_type text not null check (media_type in ('photo','video')),
  storage_path text not null unique,
  mime_type text,
  file_size bigint,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.mdf_tourist_albums add column if not exists visit_date date;
alter table public.mdf_tourist_albums add column if not exists visit_notes text not null default '';
do $$ begin
  if not exists (select 1 from pg_constraint where conname='mdf_tourist_albums_cover_media_fk') then
    alter table public.mdf_tourist_albums
      add constraint mdf_tourist_albums_cover_media_fk
      foreign key (cover_media_id) references public.mdf_tourist_media(id) on delete set null;
  end if;
end $$;

create index if not exists mdf_tourist_places_district_idx on public.mdf_tourist_places(district_name, created_at desc);
create index if not exists mdf_tourist_albums_place_idx on public.mdf_tourist_albums(place_id, created_at desc);
create index if not exists mdf_tourist_media_album_idx on public.mdf_tourist_media(album_id, created_at desc);
create index if not exists mdf_tourist_places_published_idx on public.mdf_tourist_places(is_published);
create index if not exists mdf_tourist_albums_published_idx on public.mdf_tourist_albums(is_published);
create index if not exists mdf_tourist_media_published_idx on public.mdf_tourist_media(is_published);

alter table public.mdf_tourist_places enable row level security;
alter table public.mdf_tourist_albums enable row level security;
alter table public.mdf_tourist_media enable row level security;

drop policy if exists "MDF places read published or owner" on public.mdf_tourist_places;
create policy "MDF places read published or owner" on public.mdf_tourist_places
for select to anon, authenticated
using (is_published = true or exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF places owner insert" on public.mdf_tourist_places;
create policy "MDF places owner insert" on public.mdf_tourist_places
for insert to authenticated with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF places owner update" on public.mdf_tourist_places;
create policy "MDF places owner update" on public.mdf_tourist_places
for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF places owner delete" on public.mdf_tourist_places;
create policy "MDF places owner delete" on public.mdf_tourist_places
for delete to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF albums read published or owner" on public.mdf_tourist_albums;
create policy "MDF albums read published or owner" on public.mdf_tourist_albums
for select to anon, authenticated
using (is_published = true or exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF albums owner insert" on public.mdf_tourist_albums;
create policy "MDF albums owner insert" on public.mdf_tourist_albums
for insert to authenticated with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF albums owner update" on public.mdf_tourist_albums;
create policy "MDF albums owner update" on public.mdf_tourist_albums
for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF albums owner delete" on public.mdf_tourist_albums;
create policy "MDF albums owner delete" on public.mdf_tourist_albums
for delete to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF media read published or owner" on public.mdf_tourist_media;
create policy "MDF media read published or owner" on public.mdf_tourist_media
for select to anon, authenticated
using (is_published = true or exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF media owner insert" on public.mdf_tourist_media;
create policy "MDF media owner insert" on public.mdf_tourist_media
for insert to authenticated with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF media owner update" on public.mdf_tourist_media;
create policy "MDF media owner update" on public.mdf_tourist_media
for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF media owner delete" on public.mdf_tourist_media;
create policy "MDF media owner delete" on public.mdf_tourist_media
for delete to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

grant select on public.mdf_tourist_places, public.mdf_tourist_albums, public.mdf_tourist_media to anon, authenticated;
grant insert, update, delete on public.mdf_tourist_places, public.mdf_tourist_albums, public.mdf_tourist_media to authenticated;

-- Private bucket: public visitors can read only files whose media record is published.
insert into storage.buckets (id, name, public, file_size_limit)
values ('mdf-bangladesh-media', 'mdf-bangladesh-media', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "MDF Bangladesh media published read" on storage.objects;
create policy "MDF Bangladesh media published read" on storage.objects
for select to anon, authenticated
using (
  bucket_id = 'mdf-bangladesh-media'
  and exists (
    select 1 from public.mdf_tourist_media m
    where m.storage_path = storage.objects.name and m.is_published = true
  )
);

drop policy if exists "MDF Bangladesh media owner read" on storage.objects;
create policy "MDF Bangladesh media owner read" on storage.objects
for select to authenticated
using (
  bucket_id = 'mdf-bangladesh-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);

drop policy if exists "MDF Bangladesh media owner upload" on storage.objects;
create policy "MDF Bangladesh media owner upload" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'mdf-bangladesh-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);

drop policy if exists "MDF Bangladesh media owner update" on storage.objects;
create policy "MDF Bangladesh media owner update" on storage.objects
for update to authenticated
using (
  bucket_id = 'mdf-bangladesh-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
)
with check (
  bucket_id = 'mdf-bangladesh-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);

drop policy if exists "MDF Bangladesh media owner delete" on storage.objects;
create policy "MDF Bangladesh media owner delete" on storage.objects
for delete to authenticated
using (
  bucket_id = 'mdf-bangladesh-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);
