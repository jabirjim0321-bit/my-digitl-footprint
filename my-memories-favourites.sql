-- Run once in Supabase SQL Editor. Adds Dashboard-controlled favourite status.
alter table public.my_memories
  add column if not exists is_favourite boolean not null default false;

create index if not exists my_memories_published_favourites_idx
  on public.my_memories (is_published, is_favourite, sort_order);
