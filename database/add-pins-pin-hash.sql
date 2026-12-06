ALTER TABLE public.pins ADD COLUMN IF NOT EXISTS pin_hash TEXT;

ALTER TABLE public.pins ALTER COLUMN pin DROP NOT NULL;

ALTER TABLE public.pins DROP CONSTRAINT IF EXISTS pins_pin_check;
ALTER TABLE public.pins ADD CONSTRAINT pins_pin_check CHECK (pin IS NULL OR pin ~ '^[0-9]{6}$');
