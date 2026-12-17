-- MY DIGITAL FOOTPRINT: Travel Explorer Manager
-- Additive migration. Does not alter existing tables or existing destination data.
create extension if not exists pgcrypto;

create table if not exists public.mdf_travel_destinations (
  id uuid primary key default gen_random_uuid(),
  legacy_key text unique,
  name_en text not null,
  name_bn text not null default '',
  district_key text not null,
  category smallint not null check (category between 1 and 8),
  description_en text not null default '',
  description_bn text not null default '',
  best_time text not null default '',
  how_to_reach text not null default '',
  ideal_stay text not null default '',
  image_url text not null default '',
  image_path text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- Import the existing built-in Travel Explorer destinations once, preserving the
-- current public content and its existing local image paths.
insert into public.mdf_travel_destinations
  (legacy_key, name_en, name_bn, district_key, category, description_en, description_bn,
   best_time, how_to_reach, ideal_stay, image_url, is_published, sort_order)
values
  ('cox', 'Cox''s Bazar', 'কক্সবাজার', 'Cox''SBazar', 3, 'The world''s longest unbroken natural sea beach — 120 km of sand meeting the Bay of Bengal.', 'বিশ্বের দীর্ঘতম প্রাকৃতিক সমুদ্রসৈকত — ১২০ কিমি বালুকাবেলা মিশেছে বঙ্গোপসাগরে।', 'Nov – Mar', 'Flight or overnight bus from Dhaka', '3–4 days', 'img/cox2.jpg', true, 0),
  ('sajek', 'Sajek Valley', 'সাজেক ভ্যালি', 'Rangamati', 1, 'The “Kingdom of Clouds” — a ridge-top village where mornings begin above a sea of mist.', '“মেঘের রাজ্য” — পাহাড়চূড়ার গ্রাম, যেখানে সকাল শুরু হয় কুয়াশার সমুদ্রের ওপরে।', 'Jun – Nov', 'Via Khagrachhari by jeep (chander gari)', '2 days', 'img/sajek2.jpg', true, 1),
  ('sylhet', 'Sylhet', 'সিলেট', 'Sylhet', 8, 'Rolling tea estates, sacred shrines and emerald hills along the Meghalaya border.', 'ঢেউখেলানো চা বাগান, পবিত্র মাজার আর মেঘালয় সীমান্তের সবুজ পাহাড়।', 'Jun – Oct', 'Train (Parabat Express) or flight', '3 days', 'img/sylhet-tea.jpg', true, 2),
  ('bandarban', 'Bandarban', 'বান্দরবান', 'Bandarban', 1, 'The country''s highest peaks, Nilgiri''s cloud viewpoints and the Sangu river''s quiet bends.', 'দেশের সর্বোচ্চ শৃঙ্গ, নীলগিরির মেঘ আর সাঙ্গু নদীর নিরব বাঁক।', 'Oct – Feb', 'Bus from Dhaka / Chattogram', '3–4 days', 'img/bandarban.jpg', true, 3),
  ('sundarbans', 'Sundarbans', 'সুন্দরবন', 'Khulna', 4, 'The largest mangrove forest on Earth — tidal creeks, breathing roots and the Royal Bengal tiger.', 'পৃথিবীর বৃহত্তম ম্যানগ্রোভ বন — জোয়ার-ভাটার খাল, শ্বাসমূল আর রয়েল বেঙ্গল টাইগার।', 'Nov – Feb', 'Launch from Khulna or Mongla', '3 days on a boat', 'img/sundarbans.jpg', true, 4),
  ('rangamati', 'Rangamati', 'রাঙ্গামাটি', 'Rangamati', 2, 'Kaptai Lake''s turquoise arms wind between hills, floating markets and the iconic hanging bridge.', 'পাহাড়ের ফাঁকে কাপ্তাই লেকের ফিরোজা জলরাশি, ভাসমান বাজার আর ঝুলন্ত সেতু।', 'Jul – Dec', 'Bus from Chattogram (2.5 h)', '2 days', 'img/rangamati.jpg', true, 5),
  ('kuakata', 'Kuakata', 'কুয়াকাটা', 'Patuakhali', 3, '“Daughter of the Sea” — one of the rare beaches where you watch both sunrise and sunset.', '“সাগরকন্যা” — বিরল সৈকত যেখানে সূর্যোদয় ও সূর্যাস্ত দুটোই দেখা যায়।', 'Oct – Mar', 'Via Padma Bridge by bus (6 h)', '2 days', 'img/kuakata.jpg', true, 6),
  ('jaflong', 'Jaflong', 'জাফলং', 'Sylhet', 2, 'The clear Piyain river tumbling over stones beneath the Dawki bridge and Khasi hills.', 'ডাউকি সেতু আর খাসিয়া পাহাড়ের নিচে পাথরের ওপর দিয়ে বয়ে চলা স্বচ্ছ পিয়াইন নদী।', 'Jun – Sep', '60 km from Sylhet city by car', '1 day', 'img/jaflong2.jpg', true, 7),
  ('bisnakandi', 'Bisnakandi', 'বিছনাকান্দি', 'Sylhet', 5, 'Layered stone beds and cascading streams where Meghalaya''s waterfalls spill into Bangladesh.', 'স্তরে স্তরে পাথর আর ঝরনাধারা — যেখানে মেঘালয়ের জলপ্রপাত নেমে আসে বাংলাদেশে।', 'Jun – Oct', 'Boat from Hadarpar, Sylhet', '1 day', 'img/bisnakandi.jpg', true, 8),
  ('stmartin', 'Saint Martin''s Island', 'সেন্টমার্টিন দ্বীপ', 'Cox''SBazar', 3, 'Bangladesh''s only coral island — coconut palms, turquoise shallows and starlit nights.', 'বাংলাদেশের একমাত্র প্রবাল দ্বীপ — নারকেল গাছ, ফিরোজা জল আর তারাভরা রাত।', 'Dec – Feb (permit rules apply)', 'Ship from Teknaf / Cox''s Bazar', '1–2 days', 'img/stmartin.jpg', true, 9),
  ('ratargul', 'Ratargul Swamp Forest', 'রাতারগুল জলাবন', 'Sylhet', 4, 'A freshwater swamp forest where boats drift between half-submerged trees in monsoon.', 'মিঠা পানির জলাবন — বর্ষায় অর্ধনিমজ্জিত গাছের ফাঁকে ভেসে চলে নৌকা।', 'Jul – Oct', '26 km from Sylhet city', 'Half day', 'img/ratargul.jpg', true, 10),
  ('tanguar', 'Tanguar Haor', 'টাঙ্গুয়ার হাওর', 'Sunamganj', 7, 'A vast Ramsar wetland — houseboats, migratory birds and the Meghalaya hills on the horizon.', 'বিশাল রামসার জলাভূমি — হাউসবোট, পরিযায়ী পাখি আর দিগন্তে মেঘালয়ের পাহাড়।', 'Jun – Sep', 'Houseboat from Tahirpur', '2 days', 'img/tanguar.jpg', true, 11)
on conflict (legacy_key) do nothing;

alter table public.mdf_travel_destinations add column if not exists legacy_key text;
create unique index if not exists mdf_travel_destinations_legacy_key_uidx
  on public.mdf_travel_destinations(legacy_key);

create index if not exists mdf_travel_destinations_public_order_idx
  on public.mdf_travel_destinations(is_published, sort_order, created_at);

alter table public.mdf_travel_destinations enable row level security;

drop policy if exists "MDF travel destinations read published or admin" on public.mdf_travel_destinations;
create policy "MDF travel destinations read published or admin"
on public.mdf_travel_destinations for select to anon, authenticated
using (
  is_published = true
  or exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);

drop policy if exists "MDF travel destinations admin insert" on public.mdf_travel_destinations;
create policy "MDF travel destinations admin insert"
on public.mdf_travel_destinations for insert to authenticated
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF travel destinations admin update" on public.mdf_travel_destinations;
create policy "MDF travel destinations admin update"
on public.mdf_travel_destinations for update to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "MDF travel destinations admin delete" on public.mdf_travel_destinations;
create policy "MDF travel destinations admin delete"
on public.mdf_travel_destinations for delete to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

grant select on public.mdf_travel_destinations to anon, authenticated;
grant insert, update, delete on public.mdf_travel_destinations to authenticated;

-- Public image delivery; writes are restricted to users in admin_users.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mdf-travel-explorer-media', 'mdf-travel-explorer-media', true, 8388608,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = true,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "MDF travel explorer images public read" on storage.objects;
create policy "MDF travel explorer images public read"
on storage.objects for select to anon, authenticated
using (bucket_id = 'mdf-travel-explorer-media');

drop policy if exists "MDF travel explorer images admin upload" on storage.objects;
create policy "MDF travel explorer images admin upload"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'mdf-travel-explorer-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);

drop policy if exists "MDF travel explorer images admin update" on storage.objects;
create policy "MDF travel explorer images admin update"
on storage.objects for update to authenticated
using (
  bucket_id = 'mdf-travel-explorer-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
)
with check (
  bucket_id = 'mdf-travel-explorer-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);

drop policy if exists "MDF travel explorer images admin delete" on storage.objects;
create policy "MDF travel explorer images admin delete"
on storage.objects for delete to authenticated
using (
  bucket_id = 'mdf-travel-explorer-media'
  and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
);
