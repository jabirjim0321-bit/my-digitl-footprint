-- MY DIGITAL FOOTPRINT — application data reset
-- Preserves auth.users, public.profiles, public.admin_users, schemas, policies and storage buckets.
-- Storage files are NOT deleted by this SQL. Use reset-storage.mjs separately.
BEGIN;
DO $$
DECLARE t text;
DECLARE tables_to_clear text[] := ARRAY[
  'mdf_tourist_media',
  'mdf_tourist_albums',
  'mdf_tourist_places',
  'mdf_travel_destinations',
  'media_gallery',
  'travel_diary',
  'my_memories',
  'journey_timeline',
  'site_content',
  'hero_settings',
  'contact_messages'
];
BEGIN
  FOREACH t IN ARRAY tables_to_clear LOOP
    IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
      EXECUTE format('DELETE FROM public.%I', t);
      RAISE NOTICE 'Cleared public.%', t;
    ELSE
      RAISE NOTICE 'Skipped missing table public.%', t;
    END IF;
  END LOOP;
END $$;
COMMIT;

-- Intentionally preserved: public.profiles, public.admin_users, auth.users.
-- No DELETE/TRUNCATE is run against storage.objects or storage.buckets.
