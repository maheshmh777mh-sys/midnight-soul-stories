ALTER TABLE public.stories ADD COLUMN media_kind text NOT NULL DEFAULT 'photo' CHECK (media_kind IN ('photo','video'));
ALTER TABLE public.stories ADD COLUMN track jsonb;
ALTER TABLE public.stories ADD COLUMN lyric text CHECK (lyric IS NULL OR length(lyric)<=140);