-- MY DIGITAL FOOTPRINT: extend the existing journey_timeline table safely.
-- This adds namespaced mdf_* columns only. Existing columns and rows are not dropped or renamed.

ALTER TABLE public.journey_timeline
  ADD COLUMN IF NOT EXISTS mdf_title text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_title_bn text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_year text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_date_en text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_date_bn text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_location text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_story_en text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_story_bn text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_cover_path text,
  ADD COLUMN IF NOT EXISTS mdf_days integer,
  ADD COLUMN IF NOT EXISTS mdf_districts_count integer,
  ADD COLUMN IF NOT EXISTS mdf_companions text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mdf_itinerary jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS mdf_is_published boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS mdf_sort_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS mdf_legacy_key text,
  ADD COLUMN IF NOT EXISTS mdf_created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS mdf_updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS mdf_created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid();

CREATE UNIQUE INDEX IF NOT EXISTS journey_timeline_mdf_legacy_key_uidx
  ON public.journey_timeline (mdf_legacy_key)
  WHERE mdf_legacy_key IS NOT NULL;

ALTER TABLE public.journey_timeline ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.journey_timeline TO anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.journey_timeline FROM PUBLIC, anon;
GRANT INSERT, UPDATE, DELETE ON public.journey_timeline TO authenticated;

-- A restrictive SELECT policy prevents another permissive policy from exposing drafts.
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF journey restrict read to published or owner'
  ) THEN
    CREATE POLICY "MDF journey restrict read to published or owner"
      ON public.journey_timeline AS RESTRICTIVE
      FOR SELECT TO anon, authenticated
      USING (
        mdf_is_published = true
        OR EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid())
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF journey restrict insert to owner'
  ) THEN
    CREATE POLICY "MDF journey restrict insert to owner"
      ON public.journey_timeline AS RESTRICTIVE
      FOR INSERT TO authenticated
      WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF journey restrict update to owner'
  ) THEN
    CREATE POLICY "MDF journey restrict update to owner"
      ON public.journey_timeline AS RESTRICTIVE
      FOR UPDATE TO authenticated
      USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()))
      WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF journey restrict delete to owner'
  ) THEN
    CREATE POLICY "MDF journey restrict delete to owner"
      ON public.journey_timeline AS RESTRICTIVE
      FOR DELETE TO authenticated
      USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF public read published journeys'
  ) THEN
    CREATE POLICY "MDF public read published journeys"
      ON public.journey_timeline FOR SELECT TO anon, authenticated
      USING (mdf_is_published = true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF owner read all journeys'
  ) THEN
    CREATE POLICY "MDF owner read all journeys"
      ON public.journey_timeline FOR SELECT TO authenticated
      USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF owner insert journeys'
  ) THEN
    CREATE POLICY "MDF owner insert journeys"
      ON public.journey_timeline FOR INSERT TO authenticated
      WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF owner update journeys'
  ) THEN
    CREATE POLICY "MDF owner update journeys"
      ON public.journey_timeline FOR UPDATE TO authenticated
      USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()))
      WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'journey_timeline'
      AND policyname = 'MDF owner delete journeys'
  ) THEN
    CREATE POLICY "MDF owner delete journeys"
      ON public.journey_timeline FOR DELETE TO authenticated
      USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = auth.uid()));
  END IF;
END $$;
