-- Create events table
CREATE TABLE public.events (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL, -- 'volunteerism', 'entertainment', 'seminars'
  date timestamp with time zone NOT NULL,
  location text NOT NULL,
  image_url text,
  points integer NOT NULL DEFAULT 10,
  max_participants integer,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id)
);

-- Create event_registrations table
CREATE TABLE public.event_registrations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  registered_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  UNIQUE(event_id, user_id)
);

-- Enable RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for events (public read, admin write)
CREATE POLICY "Everyone can view events"
  ON public.events
  FOR SELECT
  USING (true);

-- RLS Policies for event_registrations
CREATE POLICY "Users can view their own registrations"
  ON public.event_registrations
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own registrations"
  ON public.event_registrations
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own registrations"
  ON public.event_registrations
  FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger for events updated_at
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to add points when user registers for event
CREATE OR REPLACE FUNCTION public.handle_event_registration()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  event_points integer;
BEGIN
  -- Get points from event
  SELECT points INTO event_points FROM public.events WHERE id = NEW.event_id;
  
  -- Add points to user profile
  UPDATE public.profiles
  SET points = points + event_points
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$;

-- Trigger to add points on registration
CREATE TRIGGER on_event_registration
  AFTER INSERT ON public.event_registrations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_event_registration();

-- Insert some sample events
INSERT INTO public.events (title, description, category, date, location, points) VALUES
('Καθαρισμός Πάρκου Πεδίου Άρεως', 'Συμμετοχή σε εθελοντικό καθαρισμό του πάρκου', 'volunteerism', '2025-11-15 10:00:00+00', 'Πάρκο Πεδίου Άρεως', 20),
('Φεστιβάλ Τζαζ Αθήνας', 'Απολαύστε ζωντανή μουσική από διεθνείς καλλιτέχνες', 'entertainment', '2025-11-20 20:00:00+00', 'Μέγαρο Μουσικής', 10),
('Σεμινάριο Ψηφιακών Δεξιοτήτων', 'Βασικές δεξιότητες για την ψηφιακή εποχή', 'seminars', '2025-11-18 18:00:00+00', 'Κέντρο Πολιτισμού', 15),
('Συγκέντρωση Τροφίμων', 'Βοηθήστε στη συλλογή τροφίμων για οικογένειες σε ανάγκη', 'volunteerism', '2025-11-22 09:00:00+00', 'Δημαρχείο Αθηναίων', 25),
('Θεατρική Παράσταση', 'Κλασική παράσταση στο Εθνικό Θέατρο', 'entertainment', '2025-11-25 19:30:00+00', 'Εθνικό Θέατρο', 10),
('Σεμινάριο Φωτογραφίας', 'Μάθετε τις βασικές αρχές της φωτογραφίας', 'seminars', '2025-11-28 17:00:00+00', 'Φωτογραφικό Κέντρο Αθηνών', 15);