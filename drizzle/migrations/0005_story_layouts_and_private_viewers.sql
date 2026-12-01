ALTER TABLE public.stories ADD COLUMN layout jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(layout) = 'object');

CREATE TABLE public.story_views (
  story_id uuid NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  viewer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  viewed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (story_id, viewer_id)
);
GRANT SELECT ON public.story_views TO authenticated;
GRANT ALL ON public.story_views TO service_role;
ALTER TABLE public.story_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY story_views_creator_read ON public.story_views FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.stories s WHERE s.id = story_id AND s.owner_id = auth.uid()));
CREATE INDEX story_views_story_time ON public.story_views(story_id, viewed_at DESC);

CREATE FUNCTION public.mark_story_viewed(story uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in first'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.stories s
    WHERE s.id = story
      AND s.owner_id <> auth.uid()
      AND s.expires_at > now()
      AND public.story_visible(s.owner_id)
  ) THEN RAISE EXCEPTION 'Story unavailable'; END IF;
  INSERT INTO public.story_views(story_id, viewer_id, viewed_at)
  VALUES (story, auth.uid(), now())
  ON CONFLICT (story_id, viewer_id) DO UPDATE SET viewed_at = now();
END;
$$;
REVOKE ALL ON FUNCTION public.mark_story_viewed(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mark_story_viewed(uuid) TO authenticated;