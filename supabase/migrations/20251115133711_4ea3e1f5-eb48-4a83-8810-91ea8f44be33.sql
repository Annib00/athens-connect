-- Add tags array to events table for better matching with user interests
ALTER TABLE public.events 
ADD COLUMN tags TEXT[] DEFAULT '{}';

-- Add an index for faster tag queries
CREATE INDEX idx_events_tags ON public.events USING GIN(tags);

-- Update existing events with relevant tags based on their category
UPDATE public.events 
SET tags = CASE 
  WHEN category = 'volunteerism' THEN 
    ARRAY['Καθαρισμός πάρκων', 'Φύτευση δέντρων', 'Διοργάνωση εθελοντικών εκδηλώσεων']
  WHEN category = 'entertainment' THEN 
    ARRAY['Ζωντανή μουσική / συναυλίες', 'Θέατρο', 'Φεστιβάλ / πολιτιστικές εκδηλώσεις']
  WHEN category = 'seminars' THEN 
    ARRAY['Τεχνολογία / ψηφιακές δεξιότητες', 'Επιχειρηματικότητα / startups', 'Επαγγελματική ανάπτυξη']
  ELSE ARRAY[]::TEXT[]
END
WHERE tags IS NULL OR tags = '{}';