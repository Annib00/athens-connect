-- Add price and booking_url columns to events table
ALTER TABLE public.events
ADD COLUMN price DECIMAL(10, 2) NOT NULL DEFAULT 0,
ADD COLUMN booking_url TEXT NULL;

-- Set all existing events to have price 0
UPDATE public.events
SET price = 0
WHERE price IS NULL;