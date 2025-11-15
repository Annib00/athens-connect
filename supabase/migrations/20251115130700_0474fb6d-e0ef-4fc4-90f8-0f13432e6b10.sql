-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- RLS policy: Users can view their own roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles
  FOR SELECT
  USING (auth.uid() = user_id);

-- Security definer function to check if user has a role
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

-- Create storage bucket for event images
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-images', 'event-images', true);

-- Storage policies for event-images bucket
-- Everyone can view event images (bucket is public)
CREATE POLICY "Public can view event images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'event-images');

-- Only admins can upload event images
CREATE POLICY "Admins can upload event images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'event-images' AND
    public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Only admins can update event images
CREATE POLICY "Admins can update event images"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'event-images' AND
    public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Only admins can delete event images
CREATE POLICY "Admins can delete event images"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'event-images' AND
    public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- Admins can insert/update/delete events
CREATE POLICY "Admins can insert events"
  ON public.events
  FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can update events"
  ON public.events
  FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can delete events"
  ON public.events
  FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));