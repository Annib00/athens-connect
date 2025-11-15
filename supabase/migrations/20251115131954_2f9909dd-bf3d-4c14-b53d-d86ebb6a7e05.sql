-- =============================================
-- DROP EXISTING STORAGE POLICIES FIRST
-- =============================================
DROP POLICY IF EXISTS "Public can view event images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload event images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update event images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete event images" ON storage.objects;

-- =============================================
-- FULL DATABASE RESET & RECREATION
-- =============================================

-- Drop all existing tables and types
DROP TABLE IF EXISTS public.event_registrations CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.user_interests CASCADE;
DROP TABLE IF EXISTS public.user_roles CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TYPE IF EXISTS public.app_role CASCADE;

-- Drop existing functions
DROP FUNCTION IF EXISTS public.handle_event_registration() CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS public.has_role(_user_id uuid, _role public.app_role) CASCADE;

-- Delete and recreate storage bucket
DELETE FROM storage.objects WHERE bucket_id = 'event-images';
DELETE FROM storage.buckets WHERE id = 'event-images';

-- =============================================
-- CREATE USER ROLES ENUM
-- =============================================
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- =============================================
-- CREATE PROFILES TABLE (User Data)
-- =============================================
CREATE TABLE public.profiles (
  id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  municipality text NOT NULL DEFAULT 'Δήμος Αθηναίων',
  phone text,
  birthdate date,
  points integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id)
);

-- =============================================
-- CREATE USER INTERESTS TABLE
-- =============================================
CREATE TABLE public.user_interests (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category text NOT NULL, -- 'volunteerism', 'entertainment', 'seminars'
  interest text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  UNIQUE(user_id, category, interest)
);

-- =============================================
-- CREATE USER ROLES TABLE
-- =============================================
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- =============================================
-- CREATE EVENTS TABLE
-- =============================================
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

-- =============================================
-- CREATE EVENT REGISTRATIONS TABLE
-- =============================================
CREATE TABLE public.event_registrations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  registered_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (id),
  UNIQUE(event_id, user_id)
);

-- =============================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES - PROFILES
-- =============================================
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- =============================================
-- RLS POLICIES - USER INTERESTS
-- =============================================
CREATE POLICY "Users can view their own interests"
  ON public.user_interests FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own interests"
  ON public.user_interests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own interests"
  ON public.user_interests FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own interests"
  ON public.user_interests FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================
-- RLS POLICIES - USER ROLES
-- =============================================
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

-- =============================================
-- RLS POLICIES - EVENTS
-- =============================================
CREATE POLICY "Everyone can view events"
  ON public.events FOR SELECT
  USING (true);

-- =============================================
-- RLS POLICIES - EVENT REGISTRATIONS
-- =============================================
CREATE POLICY "Users can view their own registrations"
  ON public.event_registrations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own registrations"
  ON public.event_registrations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own registrations"
  ON public.event_registrations FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================
-- FUNCTIONS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, email, municipality, phone, birthdate)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'municipality', 'Δήμος Αθηναίων'),
    NEW.raw_user_meta_data->>'phone',
    (NEW.raw_user_meta_data->>'birthdate')::date
  );
  RETURN NEW;
END;
$$;

-- Function to check user role (for admin access)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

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

-- =============================================
-- TRIGGERS
-- =============================================

-- Trigger for profiles updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for events updated_at
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Trigger to add points on event registration
CREATE TRIGGER on_event_registration
  AFTER INSERT ON public.event_registrations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_event_registration();

-- =============================================
-- STORAGE BUCKET FOR EVENT IMAGES
-- =============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-images', 'event-images', true);

-- Storage policies for event-images bucket
CREATE POLICY "Public can view event images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-images');

CREATE POLICY "Admins can upload event images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'event-images' AND
    public.has_role(auth.uid(), 'admin'::public.app_role)
  );

CREATE POLICY "Admins can update event images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'event-images' AND
    public.has_role(auth.uid(), 'admin'::public.app_role)
  );

CREATE POLICY "Admins can delete event images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'event-images' AND
    public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- RLS policies for admins to manage events
CREATE POLICY "Admins can insert events"
  ON public.events FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can update events"
  ON public.events FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can delete events"
  ON public.events FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- =============================================
-- SAMPLE DATA
-- =============================================
INSERT INTO public.events (title, description, category, date, location, points) VALUES
('Καθαρισμός Πάρκου Πεδίου Άρεως', 'Συμμετοχή σε εθελοντικό καθαρισμό του πάρκου', 'volunteerism', '2025-11-20 10:00:00+00', 'Πάρκο Πεδίου Άρεως', 20),
('Φεστιβάλ Τζαζ Αθήνας', 'Απολαύστε ζωντανή μουσική από διεθνείς καλλιτέχνες', 'entertainment', '2025-11-25 20:00:00+00', 'Μέγαρο Μουσικής', 10),
('Σεμινάριο Ψηφιακών Δεξιοτήτων', 'Βασικές δεξιότητες για την ψηφιακή εποχή', 'seminars', '2025-11-22 18:00:00+00', 'Κέντρο Πολιτισμού', 15),
('Συγκέντρωση Τροφίμων', 'Βοηθήστε στη συλλογή τροφίμων για οικογένειες σε ανάγκη', 'volunteerism', '2025-11-28 09:00:00+00', 'Δημαρχείο Αθηναίων', 25),
('Θεατρική Παράσταση', 'Κλασική παράσταση στο Εθνικό Θέατρο', 'entertainment', '2025-12-01 19:30:00+00', 'Εθνικό Θέατρο', 10),
('Σεμινάριο Φωτογραφίας', 'Μάθετε τις βασικές αρχές της φωτογραφίας', 'seminars', '2025-12-05 17:00:00+00', 'Φωτογραφικό Κέντρο Αθηνών', 15);