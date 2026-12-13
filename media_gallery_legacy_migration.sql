-- MY DIGITAL FOOTPRINT: legacy media management extension
-- Safe, additive migration. Does not delete existing rows or policies.
ALTER TABLE public.media_gallery
  ADD COLUMN IF NOT EXISTS legacy_key text,
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS location text,
  ADD COLUMN IF NOT EXISTS duration text,
  ADD COLUMN IF NOT EXISTS title_bn text,
  ADD COLUMN IF NOT EXISTS description_bn text,
  ADD COLUMN IF NOT EXISTS poster_only boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS poster_path text;

CREATE UNIQUE INDEX IF NOT EXISTS media_gallery_legacy_key_uidx
  ON public.media_gallery (legacy_key)
  WHERE legacy_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS media_gallery_published_type_idx
  ON public.media_gallery (is_published, media_type, created_at DESC);
