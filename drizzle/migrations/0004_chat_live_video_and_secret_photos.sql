ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_kind_check;
ALTER TABLE public.messages ADD CONSTRAINT messages_kind_check CHECK (kind IN ('text','photo','voice','video'));
ALTER TABLE public.messages ADD COLUMN secret boolean NOT NULL DEFAULT false;