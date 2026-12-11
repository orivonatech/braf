-- BRAF independent Supabase migration archive
-- Source: applied migration history for Braftalents, 2026-12-11.
-- For a NEW EMPTY project only, with the managed Supabase auth/storage schemas.
-- Already applied to Braftalents: DO NOT run again there.
-- Do NOT run against the existing Lovable database or combine with the legacy supabase/migrations chain.
-- Migration history versions are preserved below for traceability.

-- Migration 20261211084829: braf_initial_schema_and_security

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  age INTEGER,
  gender TEXT,
  education_level TEXT,
  location TEXT,
  talent_category TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create assessments table
CREATE TABLE public.assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  potential_score INTEGER NOT NULL DEFAULT 0,
  skill_score INTEGER NOT NULL DEFAULT 0,
  consistency_score INTEGER NOT NULL DEFAULT 0,
  market_value_score INTEGER NOT NULL DEFAULT 0,
  tis_score NUMERIC NOT NULL DEFAULT 0,
  talent_tier TEXT NOT NULL DEFAULT 'Undiscovered',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Assessments policies
CREATE POLICY "Users can view their own assessments" ON public.assessments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own assessments" ON public.assessments FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();



-- Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS for user_roles: admins can read all, users can read own
CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id);

CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create program_content table
CREATE TABLE public.program_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  program_category TEXT NOT NULL CHECK (program_category IN ('Digital Skills', 'Arts & Design', 'Sports & Athletics', 'Business', 'STEM')),
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('video', 'image', 'gif', 'sticker')),
  thumbnail_url TEXT,
  tags TEXT[] DEFAULT '{}',
  publish_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  published BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.program_content ENABLE ROW LEVEL SECURITY;

-- Anyone can view published content
CREATE POLICY "Anyone can view published content"
  ON public.program_content FOR SELECT
  USING (published = true);

-- Admins can view all content (including unpublished)
CREATE POLICY "Admins can view all content"
  ON public.program_content FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Admins can create content
CREATE POLICY "Admins can create content"
  ON public.program_content FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Admins can update content
CREATE POLICY "Admins can update content"
  ON public.program_content FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Admins can delete content
CREATE POLICY "Admins can delete content"
  ON public.program_content FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_program_content_updated_at
  BEFORE UPDATE ON public.program_content
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for program media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'program-media',
  'program-media',
  true,
  104857600,
  ARRAY['video/mp4', 'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp', 'image/tiff', 'image/avif', 'image/heic', 'image/heif']
);

-- Anyone can view media files
CREATE POLICY "Public media read access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'program-media');

-- Admins can upload media
CREATE POLICY "Admins can upload media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'program-media' AND public.has_role(auth.uid(), 'admin'));

-- Admins can update media
CREATE POLICY "Admins can update media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'program-media' AND public.has_role(auth.uid(), 'admin'));

-- Admins can delete media
CREATE POLICY "Admins can delete media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'program-media' AND public.has_role(auth.uid(), 'admin'));



-- Normalize legacy tier values to match constraint
UPDATE public.assessments SET talent_tier = 'Rising Talent' WHERE talent_tier = 'Raw Talent';

-- 1. user_roles privilege escalation defense-in-depth
CREATE POLICY "Block non-admin role writes (insert)"
  ON public.user_roles AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Block non-admin role writes (update)"
  ON public.user_roles AS RESTRICTIVE FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Block non-admin role writes (delete)"
  ON public.user_roles AS RESTRICTIVE FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 2. Assessments immutability
CREATE POLICY "Assessments are immutable (update)"
  ON public.assessments AS RESTRICTIVE FOR UPDATE TO authenticated, anon
  USING (false) WITH CHECK (false);

CREATE POLICY "Assessments are immutable (delete)"
  ON public.assessments AS RESTRICTIVE FOR DELETE TO authenticated, anon
  USING (false);

-- 3. Score validation
ALTER TABLE public.assessments
  ADD CONSTRAINT assessments_scores_range CHECK (
    potential_score BETWEEN 0 AND 100
    AND skill_score BETWEEN 0 AND 100
    AND consistency_score BETWEEN 0 AND 100
    AND market_value_score BETWEEN 0 AND 100
    AND tis_score BETWEEN 0 AND 100
  );

ALTER TABLE public.assessments
  ADD CONSTRAINT assessments_tier_valid CHECK (
    talent_tier IN ('Undiscovered', 'Emerging Talent', 'Rising Talent', 'High Talent', 'Elite Talent')
  );

-- 4. Server-side score computation
CREATE OR REPLACE FUNCTION public.compute_assessment_scores()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  computed_tis numeric;
  computed_tier text;
BEGIN
  computed_tis := ROUND(
    (NEW.potential_score * 0.30)
    + (NEW.skill_score * 0.30)
    + (NEW.consistency_score * 0.20)
    + (NEW.market_value_score * 0.20)
  , 2);

  IF computed_tis >= 85 THEN computed_tier := 'Elite Talent';
  ELSIF computed_tis >= 70 THEN computed_tier := 'High Talent';
  ELSIF computed_tis >= 55 THEN computed_tier := 'Rising Talent';
  ELSIF computed_tis >= 40 THEN computed_tier := 'Emerging Talent';
  ELSE computed_tier := 'Undiscovered';
  END IF;

  NEW.tis_score := computed_tis;
  NEW.talent_tier := computed_tier;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assessments_compute_scores ON public.assessments;
CREATE TRIGGER assessments_compute_scores
  BEFORE INSERT ON public.assessments
  FOR EACH ROW EXECUTE FUNCTION public.compute_assessment_scores();

-- 5. Lock down SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.compute_assessment_scores() FROM PUBLIC, anon, authenticated;


-- Tighten assessments INSERT policy to authenticated only, document immutability
DROP POLICY IF EXISTS "Users can create their own assessments" ON public.assessments;
CREATE POLICY "Users can create their own assessments"
ON public.assessments
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

COMMENT ON TABLE public.assessments IS 'Assessment records are immutable: restrictive UPDATE/DELETE policies (USING false) intentionally block all modifications. Scores are recomputed server-side by the compute_assessment_scores trigger on INSERT.';

-- Remove SVG from allowed MIME types on program-media bucket to prevent stored XSS
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'video/mp4','image/jpeg','image/png','image/gif',
  'image/webp','image/bmp','image/tiff','image/avif',
  'image/heic','image/heif'
]
WHERE id = 'program-media';

-- Update handle_new_user to copy all profile fields from signup metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (
    user_id, full_name, age, gender, education_level, location, talent_category, phone
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'age', '')::int,
    NULLIF(NEW.raw_user_meta_data->>'gender', ''),
    NULLIF(NEW.raw_user_meta_data->>'education_level', ''),
    NULLIF(NEW.raw_user_meta_data->>'location', ''),
    NULLIF(NEW.raw_user_meta_data->>'talent_category', ''),
    NULLIF(NEW.raw_user_meta_data->>'phone', '')
  )
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

-- Attach trigger to auth.users (drop first to be idempotent)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for any existing auth users missing one
INSERT INTO public.profiles (user_id, full_name)
SELECT u.id, COALESCE(u.raw_user_meta_data->>'full_name', '')
FROM auth.users u
LEFT JOIN public.profiles p ON p.user_id = u.id
WHERE p.id IS NULL;


ALTER TABLE public.profiles
  ADD COLUMN status text NOT NULL DEFAULT 'pending',
  ADD COLUMN approved_at timestamptz,
  ADD COLUMN approved_by uuid;

-- Auto-approve all existing members so they keep access
UPDATE public.profiles SET status = 'approved', approved_at = now() WHERE status = 'pending';

-- Admins can view every profile
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Admins can update every profile (e.g. change approval status)
CREATE POLICY "Admins can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Prevent non-admins from changing their own approval status
CREATE OR REPLACE FUNCTION public.protect_profile_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NOT public.has_role(auth.uid(), 'admin') THEN
      RAISE EXCEPTION 'Only admins can change approval status';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_profile_status
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_status();


GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, public;

-- Match the existing application and README scoring rules.
ALTER TABLE public.assessments DROP CONSTRAINT assessments_tier_valid;
ALTER TABLE public.assessments ADD CONSTRAINT assessments_tier_valid CHECK (talent_tier IN ('Undiscovered','Raw Talent','Emerging Talent','High Talent'));
CREATE OR REPLACE FUNCTION public.compute_assessment_scores() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
 NEW.tis_score := round(NEW.potential_score * 0.25 + NEW.skill_score * 0.30 + NEW.consistency_score * 0.20 + NEW.market_value_score * 0.25,2);
 NEW.talent_tier := CASE WHEN NEW.tis_score >= 80 THEN 'High Talent' WHEN NEW.tis_score >= 60 THEN 'Emerging Talent' WHEN NEW.tis_score >= 40 THEN 'Raw Talent' ELSE 'Undiscovered' END;
 RETURN NEW;
END; $$;
-- Internal role checker: not exposed through public RPC.
CREATE SCHEMA IF NOT EXISTS braf_private;
REVOKE ALL ON SCHEMA braf_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA braf_private TO authenticated;
ALTER FUNCTION public.has_role(uuid, public.app_role) SET SCHEMA braf_private;
CREATE OR REPLACE FUNCTION braf_private.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT _user_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE ALL ON FUNCTION braf_private.has_role(uuid,public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION braf_private.has_role(uuid,public.app_role) TO authenticated;
ALTER POLICY "Admins can view all profiles" ON public.profiles TO authenticated;
ALTER POLICY "Admins can update all profiles" ON public.profiles TO authenticated;
ALTER POLICY "Users can view their own profile" ON public.profiles TO authenticated;
ALTER POLICY "Users can create their own profile" ON public.profiles TO authenticated WITH CHECK (auth.uid() = user_id AND status = 'pending' AND approved_at IS NULL AND approved_by IS NULL);
ALTER POLICY "Users can update their own profile" ON public.profiles TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
ALTER POLICY "Users can view their own assessments" ON public.assessments TO authenticated;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_status_valid CHECK(status IN ('pending','approved','rejected'));
CREATE OR REPLACE FUNCTION public.protect_profile_status() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN RAISE EXCEPTION 'Profile owner cannot change'; END IF;
 IF (NEW.status IS DISTINCT FROM OLD.status OR NEW.approved_at IS DISTINCT FROM OLD.approved_at OR NEW.approved_by IS DISTINCT FROM OLD.approved_by) AND NOT COALESCE(braf_private.has_role(auth.uid(), 'admin'),false) THEN
  RAISE EXCEPTION 'Only admins can change approval details';
 END IF;
 RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.protect_profile_status() FROM PUBLIC, anon, authenticated;
-- Explicit minimum Data API permissions.
REVOKE ALL ON public.profiles,public.assessments,public.user_roles,public.program_content FROM anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.profiles TO authenticated;
GRANT SELECT,INSERT ON public.assessments TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.user_roles,public.program_content TO authenticated;
GRANT SELECT ON public.program_content TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.profiles,public.assessments,public.user_roles,public.program_content TO service_role;
CREATE INDEX assessments_user_created_idx ON public.assessments(user_id,created_at DESC);
CREATE INDEX program_content_created_by_idx ON public.program_content(created_by);


-- Migration 20261211085015: braf_optimize_access_policies
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

-- Consolidate overlapping policies and evaluate identity/role once per statement.
DROP POLICY "Admins can view all profiles" ON public.profiles;
DROP POLICY "Admins can update all profiles" ON public.profiles;
ALTER POLICY "Users can view their own profile" ON public.profiles USING (user_id = (SELECT auth.uid()) OR (SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Users can update their own profile" ON public.profiles USING (user_id = (SELECT auth.uid()) OR (SELECT braf_private.has_role(auth.uid(), 'admin'))) WITH CHECK (user_id = (SELECT auth.uid()) OR (SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Users can create their own profile" ON public.profiles WITH CHECK (user_id = (SELECT auth.uid()) AND status = 'pending' AND approved_at IS NULL AND approved_by IS NULL);
ALTER POLICY "Users can create their own assessments" ON public.assessments WITH CHECK (user_id = (SELECT auth.uid()));
ALTER POLICY "Users can view their own assessments" ON public.assessments USING (user_id = (SELECT auth.uid()));

DROP POLICY "Admins can manage roles" ON public.user_roles;
ALTER POLICY "Admins can view all roles" ON public.user_roles USING (user_id = (SELECT auth.uid()) OR (SELECT braf_private.has_role(auth.uid(), 'admin')));
CREATE POLICY "Admins can insert roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK ((SELECT braf_private.has_role(auth.uid(), 'admin')));
CREATE POLICY "Admins can update roles" ON public.user_roles FOR UPDATE TO authenticated USING ((SELECT braf_private.has_role(auth.uid(), 'admin'))) WITH CHECK ((SELECT braf_private.has_role(auth.uid(), 'admin')));
CREATE POLICY "Admins can delete roles" ON public.user_roles FOR DELETE TO authenticated USING ((SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Block non-admin role writes (insert)" ON public.user_roles WITH CHECK ((SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Block non-admin role writes (update)" ON public.user_roles USING ((SELECT braf_private.has_role(auth.uid(), 'admin'))) WITH CHECK ((SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Block non-admin role writes (delete)" ON public.user_roles USING ((SELECT braf_private.has_role(auth.uid(), 'admin')));

ALTER POLICY "Anyone can view published content" ON public.program_content TO anon;
ALTER POLICY "Admins can view all content" ON public.program_content USING (published = true OR (SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Admins can create content" ON public.program_content WITH CHECK ((SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Admins can update content" ON public.program_content USING ((SELECT braf_private.has_role(auth.uid(), 'admin'))) WITH CHECK ((SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Admins can delete content" ON public.program_content USING ((SELECT braf_private.has_role(auth.uid(), 'admin')));

ALTER POLICY "Admins can upload media" ON storage.objects WITH CHECK (bucket_id = 'program-media' AND (SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Admins can update media" ON storage.objects USING (bucket_id = 'program-media' AND (SELECT braf_private.has_role(auth.uid(), 'admin'))) WITH CHECK (bucket_id = 'program-media' AND (SELECT braf_private.has_role(auth.uid(), 'admin')));
ALTER POLICY "Admins can delete media" ON storage.objects USING (bucket_id = 'program-media' AND (SELECT braf_private.has_role(auth.uid(), 'admin')));


-- Migration 20261211085043: braf_cache_admin_policy_checks
CREATE FUNCTION braf_private.is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = (SELECT auth.uid()) AND role = 'admin'::public.app_role)
$$;
REVOKE ALL ON FUNCTION braf_private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION braf_private.is_admin() TO authenticated;
ALTER POLICY "Users can view their own profile" ON public.profiles USING (user_id = (SELECT auth.uid()) OR (SELECT braf_private.is_admin()));
ALTER POLICY "Users can update their own profile" ON public.profiles USING (user_id = (SELECT auth.uid()) OR (SELECT braf_private.is_admin())) WITH CHECK (user_id = (SELECT auth.uid()) OR (SELECT braf_private.is_admin()));
ALTER POLICY "Admins can view all roles" ON public.user_roles USING (user_id = (SELECT auth.uid()) OR (SELECT braf_private.is_admin()));
ALTER POLICY "Admins can insert roles" ON public.user_roles WITH CHECK ((SELECT braf_private.is_admin()));
ALTER POLICY "Admins can update roles" ON public.user_roles USING ((SELECT braf_private.is_admin())) WITH CHECK ((SELECT braf_private.is_admin()));
ALTER POLICY "Admins can delete roles" ON public.user_roles USING ((SELECT braf_private.is_admin()));
ALTER POLICY "Block non-admin role writes (insert)" ON public.user_roles WITH CHECK ((SELECT braf_private.is_admin()));
ALTER POLICY "Block non-admin role writes (update)" ON public.user_roles USING ((SELECT braf_private.is_admin())) WITH CHECK ((SELECT braf_private.is_admin()));
ALTER POLICY "Block non-admin role writes (delete)" ON public.user_roles USING ((SELECT braf_private.is_admin()));
ALTER POLICY "Admins can view all content" ON public.program_content USING (published = true OR (SELECT braf_private.is_admin()));
ALTER POLICY "Admins can create content" ON public.program_content WITH CHECK ((SELECT braf_private.is_admin()));
ALTER POLICY "Admins can update content" ON public.program_content USING ((SELECT braf_private.is_admin())) WITH CHECK ((SELECT braf_private.is_admin()));
ALTER POLICY "Admins can delete content" ON public.program_content USING ((SELECT braf_private.is_admin()));
ALTER POLICY "Admins can upload media" ON storage.objects WITH CHECK (bucket_id = 'program-media' AND (SELECT braf_private.is_admin()));
ALTER POLICY "Admins can update media" ON storage.objects USING (bucket_id = 'program-media' AND (SELECT braf_private.is_admin())) WITH CHECK (bucket_id = 'program-media' AND (SELECT braf_private.is_admin()));
ALTER POLICY "Admins can delete media" ON storage.objects USING (bucket_id = 'program-media' AND (SELECT braf_private.is_admin()));


-- Migration 20261211091337: braf_admin_platform_projects_assessments
-- Administrator-managed public website content and projects.
CREATE TABLE public.site_settings (
 id integer PRIMARY KEY DEFAULT 1 CHECK(id=1),
 hero_title text NOT NULL CHECK(length(btrim(hero_title)) BETWEEN 1 AND 160),
 hero_description text NOT NULL CHECK(length(btrim(hero_description)) BETWEEN 1 AND 600),
 contact_location text NOT NULL CHECK(length(btrim(contact_location)) BETWEEN 1 AND 160),
 contact_email text NOT NULL CHECK(length(contact_email) BETWEEN 3 AND 254 AND contact_email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
 contact_phone text NOT NULL CHECK(length(btrim(contact_phone)) BETWEEN 1 AND 40),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.site_settings(id,hero_title,hero_description,contact_location,contact_email,contact_phone) VALUES
(1,'Discover and Develop Youth Talent Early','BRAF Ltd identifies, measures, and transforms raw potential into real-world skills and income opportunities.','Kigali, Rwanda','info@brafltd.rw','+250 787 390 252');
CREATE POLICY "Public website settings" ON public.site_settings FOR SELECT TO anon,authenticated USING(true);
CREATE POLICY "Admin updates website settings" ON public.site_settings FOR UPDATE TO authenticated USING((SELECT braf_private.is_admin())) WITH CHECK((SELECT braf_private.is_admin()));
REVOKE ALL ON public.site_settings FROM anon,authenticated;
GRANT SELECT ON public.site_settings TO anon,authenticated;
GRANT UPDATE(hero_title,hero_description,contact_location,contact_email,contact_phone) ON public.site_settings TO authenticated;
CREATE TRIGGER site_settings_updated BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.projects (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK(length(btrim(title)) BETWEEN 1 AND 160),
 description text NOT NULL CHECK(length(btrim(description)) BETWEEN 1 AND 2000),
 category text NOT NULL CHECK(length(btrim(category)) BETWEEN 1 AND 100),
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid()
);
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published projects" ON public.projects FOR SELECT TO anon USING(status='published');
CREATE POLICY "Members read published projects admins read all" ON public.projects FOR SELECT TO authenticated USING(status='published' OR (SELECT braf_private.is_admin()));
CREATE POLICY "Admins create projects" ON public.projects FOR INSERT TO authenticated WITH CHECK((SELECT braf_private.is_admin()) AND created_by=(SELECT auth.uid()));
CREATE POLICY "Admins update projects" ON public.projects FOR UPDATE TO authenticated USING((SELECT braf_private.is_admin())) WITH CHECK((SELECT braf_private.is_admin()));
REVOKE ALL ON public.projects FROM anon,authenticated;
-- Creator identity is private; public queries must explicitly select public fields.
GRANT SELECT(id,title,description,category,status,created_at,updated_at) ON public.projects TO anon,authenticated;
GRANT INSERT(title,description,category,status),UPDATE(title,description,category,status) ON public.projects TO authenticated;
CREATE TRIGGER projects_updated BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Admin can record new assessments, but history is still immutable.
ALTER TABLE public.assessments ADD COLUMN recorded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.assessments ADD COLUMN source text NOT NULL DEFAULT 'self' CHECK(source IN ('self','admin'));
CREATE INDEX assessments_recorded_by_idx ON public.assessments(recorded_by);
CREATE FUNCTION braf_private.set_assessment_actor() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 NEW.recorded_by := auth.uid();
 NEW.source := CASE WHEN NEW.user_id IS DISTINCT FROM auth.uid() AND auth.uid() IS NOT NULL THEN 'admin' ELSE 'self' END;
 RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION braf_private.set_assessment_actor() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER assessment_actor BEFORE INSERT ON public.assessments FOR EACH ROW EXECUTE FUNCTION braf_private.set_assessment_actor();
ALTER POLICY "Users can view their own assessments" ON public.assessments USING(user_id=(SELECT auth.uid()) OR (SELECT braf_private.is_admin()));
ALTER POLICY "Users can create their own assessments" ON public.assessments WITH CHECK(user_id=(SELECT auth.uid()) OR ((SELECT braf_private.is_admin()) AND EXISTS(SELECT 1 FROM public.profiles p WHERE p.user_id=assessments.user_id AND p.status='approved')));


-- Migration 20261211091417: braf_projects_creator_index
CREATE INDEX projects_created_by_idx ON public.projects(created_by);

-- braf_website_development_program: allow a dedicated Website Development content category.
ALTER TABLE public.program_content DROP CONSTRAINT program_content_program_category_check, ADD CONSTRAINT program_content_program_category_check CHECK (program_category IN ('Digital Skills', 'Arts & Design', 'Sports & Athletics', 'Business', 'STEM', 'Website Development'));

-- braf_project_website_url
ALTER TABLE public.projects ADD COLUMN website_url text CHECK (website_url IS NULL OR (length(website_url) <= 2048 AND website_url ~ '^https://[A-Za-z0-9][^[:space:]<>]*$'));
GRANT SELECT(website_url) ON public.projects TO anon,authenticated;
GRANT INSERT(website_url),UPDATE(website_url) ON public.projects TO authenticated;

-- braf_editable_program_settings
CREATE TABLE public.program_settings (
 category text PRIMARY KEY CHECK(category IN ('STEM','Website Development','Digital Skills','Arts','Languages','Photography','Videography','Sports (Volleyball & Basketball)','Martial Arts (KungFu & Karate)','Business / Financial Literacy','Coaching & Refereeing')),
 name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 100),
 headline text NOT NULL CHECK(length(btrim(headline)) BETWEEN 1 AND 160),
 description text NOT NULL CHECK(length(btrim(description)) BETWEEN 1 AND 4000),
 duration text CHECK(length(btrim(duration)) BETWEEN 1 AND 80),
 frequency text CHECK(length(btrim(frequency)) BETWEEN 1 AND 80),
 total_sessions text CHECK(length(btrim(total_sessions)) BETWEEN 1 AND 80),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((duration IS NULL AND frequency IS NULL AND total_sessions IS NULL) OR (duration IS NOT NULL AND frequency IS NOT NULL AND total_sessions IS NOT NULL))
);
ALTER TABLE public.program_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.program_settings FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.program_settings TO anon,authenticated;
GRANT UPDATE(name,headline,description,duration,frequency,total_sessions) ON public.program_settings TO authenticated;
CREATE POLICY "Public reads program settings" ON public.program_settings FOR SELECT TO anon,authenticated USING (true);
CREATE POLICY "Administrators edit program settings" ON public.program_settings FOR UPDATE TO authenticated USING ((SELECT braf_private.is_admin())) WITH CHECK ((SELECT braf_private.is_admin()));
CREATE TRIGGER program_settings_updated BEFORE UPDATE ON public.program_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.program_settings(category,name,headline,description,duration,frequency,total_sessions) VALUES
('STEM','STEM','Science, Technology, Engineering and Mathematics','Explore practical science and technology projects, including artificial intelligence, Internet of Things, engineering, and problem-solving for real-world needs.',NULL,NULL,NULL),
('Website Development','Website Development','Build Modern, Responsive Websites','Explore website design and development through HTML, CSS, JavaScript, responsive layouts, accessibility, Git version control, hosting and deployment. Build practical portfolio projects and develop skills for freelance work and digital careers.',NULL,NULL,NULL),
('Digital Skills','Digital Skills','Master the Tools of Tomorrow','From basic computer literacy and internet navigation to coding, web development, and online safety — our Digital Skills program equips youth with the competencies needed for Rwanda''s growing digital economy and the modern workplace.','12 Weeks','3 sessions / week','36 sessions'),
('Arts','Arts','Unleash Your Creative Voice','Explore painting, drawing, sculpture, and mixed media while building a portfolio that opens doors to creative careers. Our Arts program nurtures self-expression, visual storytelling, and cultural appreciation in every participant.','10 Weeks','2 sessions / week','20 sessions'),
('Languages','Languages','Speak the World','Strengthen your communication through English, French, Kinyarwanda, and public speaking training. Language fluency and confident expression unlock educational opportunities, employability, and global collaboration.','8 Weeks','2 sessions / week','16 sessions'),
('Photography','Photography','Frame the Moment','Learn camera techniques, composition, lighting, and photo editing. From portraits to documentary work, develop the artistic eye and technical mastery to capture compelling images and build a professional photography practice.','10 Weeks','2 sessions / week','20 sessions'),
('Videography','Videography','Tell Stories That Move','Dive into filmmaking, video editing, and content creation. Master scripting, shooting, and post-production to produce powerful stories for documentaries, social media, and professional productions.','12 Weeks','2 sessions / week','24 sessions'),
('Sports (Volleyball & Basketball)','Sports (Volleyball & Basketball)','Excel on the Court','Train in volleyball and basketball to develop athletic excellence, teamwork, and sportsmanship. Compete in structured leagues and tournaments while building discipline, resilience, and leadership that transcends the game.','16 Weeks','3 sessions / week','48 sessions'),
('Martial Arts (KungFu & Karate)','Martial Arts (KungFu & Karate)','Strength Through Discipline','Cultivate self-defense skills, physical fitness, and mental focus through KungFu and Karate. Our martial arts programs build confidence, respect, and resilience — shaping disciplined young leaders on and off the mat.','16 Weeks','3 sessions / week','48 sessions'),
('Business / Financial Literacy','Business / Financial Literacy','Build Your Future','Learn entrepreneurship, budgeting, business planning, and financial management. Gain practical skills to launch ventures, manage money wisely, and contribute to Rwanda''s economic growth as a capable young entrepreneur.','8 Weeks','2 sessions / week','16 sessions'),
('Coaching & Refereeing','Coaching & Refereeing','Lead the Next Generation','Develop leadership, officiating expertise, mentorship abilities, and sports management skills. Train to guide teams, manage fair competitions, and inspire the next wave of athletes in your community.','10 Weeks','2 sessions / week','20 sessions');
ALTER TABLE public.program_content DROP CONSTRAINT program_content_program_category_check, ADD CONSTRAINT program_content_program_category_check CHECK (program_category IN ('STEM','Website Development','Digital Skills','Arts','Languages','Photography','Videography','Sports (Volleyball & Basketball)','Martial Arts (KungFu & Karate)','Business / Financial Literacy','Coaching & Refereeing','Arts & Design','Sports & Athletics','Business'));

-- braf_article_image_gallery
ALTER TABLE public.program_content ADD COLUMN additional_images text[] NOT NULL DEFAULT '{}'::text[] CHECK (cardinality(additional_images) <= 19 AND array_position(additional_images,NULL) IS NULL);

-- braf_digital_skills_curriculum
CREATE TABLE public.training_modules (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 category text NOT NULL REFERENCES public.program_settings(category) ON DELETE RESTRICT,
 position integer NOT NULL CHECK(position BETWEEN 1 AND 1000),
 title text NOT NULL CHECK(length(btrim(title)) BETWEEN 1 AND 160),
 sessions integer NOT NULL CHECK(sessions BETWEEN 1 AND 200),
 topics text NOT NULL CHECK(length(btrim(topics)) BETWEEN 1 AND 10000),
 outcomes text NOT NULL CHECK(length(btrim(outcomes)) BETWEEN 1 AND 10000),
 practical_task text NOT NULL CHECK(length(btrim(practical_task)) BETWEEN 1 AND 10000),
 resource_url text CHECK(resource_url IS NULL OR (length(resource_url)<=2048 AND resource_url ~ '^https://[A-Za-z0-9][^[:space:]<>]*$')),
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.training_modules ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_modules FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.training_modules TO anon,authenticated;
GRANT INSERT(category,position,title,sessions,topics,outcomes,practical_task,resource_url,status) ON public.training_modules TO authenticated;
GRANT UPDATE(position,title,sessions,topics,outcomes,practical_task,resource_url,status) ON public.training_modules TO authenticated;
CREATE POLICY "Published modules visible" ON public.training_modules FOR SELECT TO anon,authenticated USING (status='published');
CREATE POLICY "Administrators read all modules" ON public.training_modules FOR SELECT TO authenticated USING ((SELECT braf_private.is_admin()));
CREATE POLICY "Administrators create modules" ON public.training_modules FOR INSERT TO authenticated WITH CHECK ((SELECT braf_private.is_admin()));
CREATE POLICY "Administrators edit modules" ON public.training_modules FOR UPDATE TO authenticated USING ((SELECT braf_private.is_admin())) WITH CHECK ((SELECT braf_private.is_admin()));
CREATE INDEX training_modules_category_position_idx ON public.training_modules(category,position,id);
CREATE TRIGGER training_modules_updated BEFORE UPDATE ON public.training_modules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.training_modules(category,position,title,sessions,topics,outcomes,practical_task,status) VALUES
('Digital Skills',1,'Computer Fundamentals',4,'Computer hardware and operating systems; typing and keyboard shortcuts; files, folders and backups.','Operate a computer confidently; organize files; use basic troubleshooting.','Create an organized folder structure, type a document and make a backup.','published'),
('Digital Skills',2,'Microsoft Word',4,'Document layout; styles and tables; headers and footers; proofreading and PDF export.','Produce professional business documents and CVs.','Create a CV and a formal business letter, then export both as PDF.','published'),
('Digital Skills',3,'Microsoft Excel',6,'Data entry and formatting; SUM, AVERAGE, IF and COUNTIF; sorting, filtering, charts and validation.','Build accurate spreadsheets for inventory, budgeting and reporting.','Develop an inventory or monthly budget workbook with formulas and a summary report.','published'),
('Digital Skills',4,'Microsoft PowerPoint',3,'Slide layouts; visual hierarchy; charts and images; presenting effectively.','Prepare a clear, consistent professional presentation.','Create and present a five-slide business pitch.','published'),
('Digital Skills',5,'Google Workspace',3,'Docs, Sheets, Drive and Gmail; file sharing; collaboration and permissions.','Collaborate on documents and manage online work safely.','Create a shared folder and collaborate on a project document with appropriate permissions.','published'),
('Digital Skills',6,'Internet Skills',3,'Web research; source evaluation; professional email; online forms and digital services.','Find reliable information and communicate professionally online.','Research a business topic, compare credible sources and write a professional email.','published'),
('Digital Skills',7,'Artificial Intelligence',4,'AI tools and prompting; verification; privacy; responsible use and productivity.','Use AI responsibly while checking accuracy and protecting sensitive information.','Use AI to assist with a workplace task, verify the results and document corrections.','published'),
('Digital Skills',8,'Digital Marketing',4,'Audience research; content planning; social media promotion; basic campaign metrics.','Plan a digital campaign and evaluate its performance.','Design a one-week content calendar and sample promotional campaign.','published'),
('Digital Skills',9,'Cybersecurity',2,'Strong passwords; multifactor authentication; phishing; safe browsing and personal data protection.','Recognize common online threats and apply everyday security practices.','Create a personal digital safety checklist and identify warning signs in sample phishing messages.','published'),
('Digital Skills',10,'Freelancing',3,'Professional profiles; portfolios; proposals; scope and pricing; client communication and safe payments.','Prepare for freelance work with realistic expectations and safe client practices.','Create a sample freelance profile, service proposal and portfolio of course assignments.','published');
UPDATE public.program_settings SET headline='Build Practical Digital Skills for Work and Business',description='Develop everyday computer skills, office productivity, online collaboration, responsible AI use, digital marketing, cybersecurity and freelancing through practical assignments. Website Development and STEM are separate specialized programs.' WHERE category='Digital Skills' AND headline='Master the Tools of Tomorrow';

-- braf_digital_skills_submissions
CREATE TABLE public.training_submissions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 module_id uuid NOT NULL REFERENCES public.training_modules(id) ON DELETE RESTRICT,
 response text NOT NULL CHECK(length(btrim(response)) BETWEEN 1 AND 20000),
 work_url text CHECK(work_url IS NULL OR (length(work_url)<=2048 AND work_url ~ '^https://[A-Za-z0-9][^[:space:]<>]*$')),
 status text NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','approved','revision_requested')),
 feedback text CHECK(feedback IS NULL OR length(feedback)<=5000),
 reviewed_at timestamptz,
 reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 submitted_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((status='submitted' AND reviewed_at IS NULL AND feedback IS NULL AND reviewed_by IS NULL) OR (status IN ('approved','revision_requested') AND reviewed_at IS NOT NULL)),
 CHECK (status<>'revision_requested' OR (feedback IS NOT NULL AND length(btrim(feedback))>0))
);
ALTER TABLE public.training_submissions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_submissions FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.training_submissions TO authenticated;
GRANT INSERT(module_id,response,work_url) ON public.training_submissions TO authenticated;
GRANT UPDATE(status,feedback) ON public.training_submissions TO authenticated;
CREATE UNIQUE INDEX training_submissions_active_unique ON public.training_submissions(user_id,module_id) WHERE status IN ('submitted','approved');
CREATE INDEX training_submissions_member_idx ON public.training_submissions(user_id,submitted_at DESC,id);
CREATE INDEX training_submissions_review_idx ON public.training_submissions(status,submitted_at DESC,id);
CREATE POLICY "Members read own training submissions" ON public.training_submissions FOR SELECT TO authenticated USING (user_id=(SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id=(SELECT auth.uid()) AND p.status='approved'));
CREATE POLICY "Admins read training submissions" ON public.training_submissions FOR SELECT TO authenticated USING ((SELECT braf_private.is_admin()));
CREATE POLICY "Approved members submit training assignments" ON public.training_submissions FOR INSERT TO authenticated WITH CHECK (
 user_id=(SELECT auth.uid()) AND status='submitted' AND NOT (SELECT braf_private.is_admin())
 AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id=(SELECT auth.uid()) AND p.status='approved')
 AND EXISTS (SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.category='Digital Skills' AND m.status='published')
);
CREATE POLICY "Admins review pending training submissions" ON public.training_submissions FOR UPDATE TO authenticated USING ((SELECT braf_private.is_admin()) AND status='submitted') WITH CHECK ((SELECT braf_private.is_admin()) AND status IN ('approved','revision_requested'));
CREATE FUNCTION braf_private.stamp_training_review() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF OLD.status <> 'submitted' OR NEW.status NOT IN ('approved','revision_requested') OR NOT braf_private.is_admin() OR auth.uid() IS NULL THEN
  RAISE EXCEPTION 'Invalid training review' USING ERRCODE='42501';
 END IF;
 NEW.reviewed_at:=now();
 NEW.reviewed_by:=auth.uid();
 NEW.feedback:=nullif(btrim(NEW.feedback),'');
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION braf_private.stamp_training_review() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER training_submission_review BEFORE UPDATE ON public.training_submissions FOR EACH ROW EXECUTE FUNCTION braf_private.stamp_training_review();

-- braf_digital_skills_learning_lessons
CREATE TABLE public.training_lessons (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 module_id uuid NOT NULL REFERENCES public.training_modules(id) ON DELETE RESTRICT,
 position integer NOT NULL CHECK(position BETWEEN 1 AND 200),
 title text NOT NULL CHECK(length(btrim(title)) BETWEEN 1 AND 160),
 objective text NOT NULL CHECK(length(btrim(objective)) BETWEEN 1 AND 2000),
 lesson_body text NOT NULL CHECK(length(btrim(lesson_body)) BETWEEN 1 AND 30000),
 practice text NOT NULL CHECK(length(btrim(practice)) BETWEEN 1 AND 10000),
 check_question text NOT NULL CHECK(length(btrim(check_question)) BETWEEN 1 AND 3000),
 check_answer text NOT NULL CHECK(length(btrim(check_answer)) BETWEEN 1 AND 5000),
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(module_id,position)
);
ALTER TABLE public.training_lessons ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_lessons FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.training_lessons TO anon,authenticated;
GRANT INSERT(module_id,position,title,objective,lesson_body,practice,check_question,check_answer,status) ON public.training_lessons TO authenticated;
GRANT UPDATE(position,title,objective,lesson_body,practice,check_question,check_answer,status) ON public.training_lessons TO authenticated;
CREATE POLICY "Read published lessons" ON public.training_lessons FOR SELECT TO anon,authenticated USING (status='published' AND EXISTS (SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.status='published'));
CREATE POLICY "Admin read lessons" ON public.training_lessons FOR SELECT TO authenticated USING ((SELECT braf_private.is_admin()));
CREATE POLICY "Admin create lessons" ON public.training_lessons FOR INSERT TO authenticated WITH CHECK ((SELECT braf_private.is_admin()));
CREATE POLICY "Admin edit lessons" ON public.training_lessons FOR UPDATE TO authenticated USING ((SELECT braf_private.is_admin())) WITH CHECK ((SELECT braf_private.is_admin()));
CREATE TRIGGER training_lessons_updated BEFORE UPDATE ON public.training_lessons FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.training_lessons(module_id,position,title,objective,lesson_body,practice,check_question,check_answer,status)
SELECT m.id,v.position,v.title,v.objective,v.lesson_body,v.practice,v.check_question,v.check_answer,'published'
FROM (VALUES
('Computer Fundamentals',1,'Computer hardware and operating systems','Identify common computer components and operate a computer safely.','A computer receives input, processes information, stores data and produces output. The keyboard and mouse are input devices; the screen and printer are output devices. The processor executes instructions, RAM holds temporary working data and storage keeps files after shutdown. An operating system (OS), such as Windows, manages hardware and lets applications run. An application is a tool for a specific task, such as Word for documents. Use the system''s shutdown command instead of cutting power. Keep liquids away from equipment and avoid blocking ventilation.','On a computer, identify five physical components. Start the OS, open a text editor, switch between two applications and shut down correctly. Write one sentence explaining RAM versus storage.','Why does a saved document survive shutdown but an unsaved edit may not?','Saved files are written to persistent storage; unsaved edits may exist only in temporary memory.'),
('Computer Fundamentals',2,'Typing and keyboard productivity','Type and edit text using common keyboard shortcuts.','Use both hands and a comfortable posture. The home-row keys on a QWERTY keyboard are A S D F and J K L ;. Accuracy matters more than speed at first. In many Windows applications, Ctrl+C copies selected text, Ctrl+X cuts, Ctrl+V pastes, Ctrl+Z undoes and Ctrl+S saves. Ctrl+A selects all. On macOS, many equivalent shortcuts use Command instead. Select text before applying a shortcut. Practice punctuation, capital letters and numbers as well as letters.','Type a 100-word introduction about a fictional business. Correct spelling, copy one sentence, move another sentence using cut and paste, save the file and reopen it.','What is the difference between copy and cut?','Copy leaves the original in place; cut removes the selected item when the operation is completed.'),
('Computer Fundamentals',3,'Files, folders and backups','Organize documents and preserve recoverable copies.','A file holds information and a folder groups files. Extensions identify formats: .docx is a Word document, .xlsx is an Excel workbook and .pdf is a portable document. Use meaningful names, such as Budget_2026-12_v01.xlsx, instead of Final-final. Rename through the file manager without accidentally changing the extension. Copying creates another file; moving relocates it. A backup is a separate recoverable copy, not merely another shortcut to the same file. Keep at least one backup on a separate storage device or approved cloud service and test restoration.','Create BRAF_Practice with Documents, Spreadsheets and Presentations subfolders. Save a sample file inside Documents, copy it to a separate backup location, and reopen the backup. Do not use confidential files.','Why is a shortcut not a backup?','It points to the original file and cannot restore the contents if the original is lost.'),
('Computer Fundamentals',4,'Basic troubleshooting and safe maintenance','Resolve common problems using a systematic process.','Identify the symptom first: is the problem with power, an application, storage or the network? Check simple causes such as disconnected cables, muted sound or a disabled Wi-Fi connection. Save work before restarting an application or computer. Check available storage and install updates from official sources. If a file is missing, search by name and inspect the recycle bin or backup. Avoid random repair software, untrusted downloads and deleting unfamiliar system files. When escalating a problem, record the error message and what you already tried.','Simulate a muted audio setting and a misplaced practice file. Restore sound, locate the file and record the troubleshooting steps. Make the module folder, typed document and backup ready for submission.','What should you do before restarting a computer?','Save open work and check that no important operation, such as an update, will be interrupted.'),
('Microsoft Word',1,'Create and format a document','Create a readable, consistent Word document.','A Word document combines text and layout. Set page size and margins in Layout, then use Home for font, size, paragraph alignment and spacing. Use a readable body size such as 11 or 12 pt and consistent headings. Avoid using repeated spaces or blank lines to align content; use paragraph spacing and alignment. Save as .docx to preserve editability. Use Find to locate text and Undo to correct unintended changes. The same principles apply to compatible word processors, although menus may differ.','Create a one-page report titled Monthly Activity Report. Include a date, two short paragraphs and a three-item bullet list. Use consistent font, spacing and margins. Save the editable document.','Why is paragraph spacing preferable to repeated blank lines?','It creates consistent spacing that can be changed without editing every paragraph.'),
('Microsoft Word',2,'Styles, headings and document structure','Use Word styles to organize longer documents.','Styles store reusable formatting rules. Apply Title to the document title, Heading 1 to main sections and Heading 2 to subsections, instead of manually making every heading bold. This improves consistency, navigation and accessibility. For a longer report, Word can generate a table of contents from heading styles. Use page breaks to start a new page rather than pressing Enter repeatedly. Keep headings with the related text and use meaningful section names.','Create a two-page report with Introduction, Findings and Recommendations. Apply heading styles and insert a table of contents through References if available. Edit the text and update the contents.','What happens when you change a heading style?','Paragraphs using that style update consistently, rather than requiring individual formatting changes.'),
('Microsoft Word',3,'Tables, headers and page numbers','Use structured information and page elements effectively.','A table organizes related information into rows and columns. Choose Insert > Table, name the column headings and keep each cell focused on one value. Align numeric values consistently and avoid unnecessary borders. A header appears near the top of pages; a footer appears near the bottom. Insert page numbers through the page-number feature so they update automatically. Check that tables fit the page and that headings remain readable. Add alternative text to meaningful images when possible.','Create a small attendance table with Name, Date and Status using invented names. Add a document header, footer and automatic page number. Check the print preview for clipped text.','Why should page numbers be inserted automatically?','They update when pages are added or removed, avoiding incorrect manual numbering.'),
('Microsoft Word',4,'Professional CV, letter and PDF export','Produce and check documents suitable for business use.','A CV summarizes contact details, skills, education and relevant experience; use truthful information and an organized layout. A formal letter includes sender and recipient details, date, subject, greeting, purpose, action requested and closing. Use concise language and proofread names, dates and figures. PDF preserves the visual layout for sharing, while the editable source remains useful for updates. Use Save As or Export to create a PDF, then open the exported file to verify page breaks and readability. Avoid exposing unnecessary personal details in sample work.','Create a fictional one-page CV and a formal letter requesting a training opportunity. Save both as .docx and export to PDF. Verify the PDF files before sharing evidence.','Which format should you retain when you need to edit the document later?','Keep the editable .docx source and share a PDF when a fixed-layout copy is needed.'),
('Microsoft Excel',1,'Workbook structure and clean data entry','Create a structured spreadsheet with consistent data types.','A workbook contains worksheets. A cell is identified by column and row, such as B2; a range such as B2:B6 contains several cells. Enter one record per row and one field per column. Use unique, descriptive headers and avoid merged cells inside the data table. Dates and numbers should be actual date and numeric values rather than text. Formatting changes appearance, not the underlying value. For Rwandan francs, use an RWF label in the heading or a currency format without typing RWF inside numeric cells.','Create a sheet with Item, Quantity, Unit price (RWF), Total (RWF). Enter Notebook, 5, 1200; Pen, 10, 300; Folder, 3, 800. Format quantities and prices as numbers and save the workbook.','Why should you not type currency symbols and words into every numeric value?','Text values may prevent reliable calculations, sorting and numeric analysis.'),
('Microsoft Excel',2,'Formulas and cell references','Calculate totals and use relative and absolute references.','A formula starts with =. In D2, enter =B2*C2 to multiply quantity by price. Copy the formula down; relative references adjust to each row. An absolute reference such as $F$2 remains fixed when copied, useful for a rate or target stored in one cell. Use parentheses to clarify operation order. Check a few results manually and inspect formulas in the formula bar. Excel may show #DIV/0! when dividing by zero or #VALUE! when incompatible data is used.','Use the previous workbook. Calculate D2:D4 by filling down. The expected totals are 6000, 3000 and 2400 RWF. In F2 enter 10%, and in E2 calculate a demonstration discount amount =D2*$F$2. Copy down and verify.','What does $F$2 do when a formula is copied?','It keeps both the column and the row fixed.'),
('Microsoft Excel',3,'SUM, AVERAGE and COUNTIF','Summarize numeric data and count matching records.','SUM adds values, AVERAGE calculates their arithmetic mean and COUNTIF counts cells satisfying one condition. For the inventory sheet, =SUM(D2:D4) returns 11400, and =AVERAGE(D2:D4) returns 3800. =COUNTIF(B2:B4,">=5") returns 2 because quantities 5 and 10 satisfy the condition. Use ranges that include all relevant records and exclude headings. Some regional Excel settings use semicolons instead of commas between function arguments.','Add a summary area for total stock value, average item total and count of items with quantity at least 5. Change one quantity and confirm the results update. Compare one result with a manual calculation.','What does COUNTIF count?','Cells within a range that match the specified condition.'),
('Microsoft Excel',4,'IF, validation and reliable inputs','Use conditional logic and reduce data-entry errors.','IF evaluates a logical test and returns one of two results. For example, =IF(B2<5,"Reorder","OK") labels quantities below 5. Data Validation can restrict Quantity to whole numbers greater than or equal to zero, and provide a dropdown for a status field. Conditional formatting highlights cells meeting conditions but does not change their values. Use validation and formula checks together; a copied or imported value may still need checking.','Add a Stock status column using IF. Apply whole-number validation to quantities and highlight quantities below 5. Try entering -1, inspect the validation behavior, then return to valid data. Verify the Folder row is labeled Reorder.','Does conditional formatting change a cell''s stored value?','No. It changes its visual appearance according to rules.'),
('Microsoft Excel',5,'Sorting, filtering and charts','Analyze a table without disconnecting related records.','Sorting changes row order; filtering temporarily hides rows that do not match criteria. Select the complete table, not one isolated column, when sorting records. Turn data into an Excel table through Insert > Table if available. Filter by status to locate items needing action. Choose a column or bar chart for comparisons and a line chart for changes over time. Use a clear chart title, labeled units and sensible categories. A chart should answer a question, not merely decorate a report.','Sort inventory by Total from largest to smallest while keeping item names matched. Filter Reorder items. Clear filters, create a bar chart comparing item totals, and check that the axis identifies RWF.','What is the risk of sorting only one column in a table?','Values can become detached from their original records, producing incorrect information.'),
('Microsoft Excel',6,'Build a complete inventory or budget workbook','Combine clean data, formulas and a summary into a practical deliverable.','A useful workbook separates source data, calculations and a concise report. For inventory, record each item, quantity and unit cost; calculate line values and total value. For a budget, record planned and actual amounts and calculate variance as actual minus planned. Keep assumptions visible and use validation to reduce mistakes. Check blank cells, duplicated identifiers, formula ranges and a few totals manually. Save an editable source and document what the summary means.','Create an inventory workbook with at least 10 fictional items, validation, line totals, reorder status and a summary chart; or a monthly budget with at least 10 entries, planned/actual totals and variance. Include a short written interpretation and evidence link for review.','How can you demonstrate that your workbook is reliable?','Check inputs, verify representative formulas manually and confirm totals update when source data changes.'),
('Microsoft PowerPoint',1,'Slide structure and visual hierarchy','Plan a presentation with one clear message per slide.','A presentation supports a speaker rather than replacing the speech. Begin with the audience, purpose and desired action. Use a consistent slide theme, readable headings and short supporting points. A logical business pitch introduces a problem, proposes a solution, explains benefits and ends with an action. Use large text and strong contrast; avoid long paragraphs and unnecessary animations. The slide master or theme can maintain consistent design across slides.','Plan five slides for a fictional business: title, problem, solution, benefits and next step. Create the slides with a consistent theme and readable headings.','Why should a slide focus on one main message?','It helps the audience understand the point quickly without competing information.'),
('Microsoft PowerPoint',2,'Charts, images and accessible design','Use visuals to explain evidence clearly.','Images should support the message and have appropriate usage rights. Crop images carefully without distorting their proportions. A chart makes numerical comparisons easier; label data, units and time periods, and avoid misleading scales. Use alignment guides and consistent spacing. Do not communicate important distinctions through color alone. Add alternative text for meaningful visuals and check contrast. A simple chart or diagram is often more effective than decorative imagery.','Add a chart with fictional monthly sales of 20, 35 and 45 units, plus an appropriately licensed or original image. Label the units and use consistent alignment. Explain the trend without inventing a cause.','What makes a chart trustworthy?','Accurate source values, clear labels, appropriate scales and a description supported by the data.'),
('Microsoft PowerPoint',3,'Presenting and delivering a business pitch','Deliver and evaluate a concise presentation.','Practice explaining slides in your own words, not reading every line. Introduce the purpose, describe evidence, explain the proposed solution and close with a clear request. Use speaker notes as reminders. Rehearse with a timer and check the slide show on the intended screen. Anticipate questions and acknowledge uncertainties. Export a PDF for easy sharing if the audience does not need animations. Keep an editable PowerPoint file for revisions.','Rehearse the five-slide pitch for three to five minutes. Ask a peer to identify the main message and give one improvement. Revise the slides, export a PDF and submit a short reflection.','What is the purpose of speaker notes?','They help the presenter remember supporting explanations without overcrowding slides.'),
('Google Workspace',1,'Drive and safe sharing','Organize cloud files and choose appropriate access permissions.','Google Drive stores files online and allows authorized people to access them from different devices. Create folders with clear names and use search to find documents. Sharing permissions commonly distinguish viewer, commenter and editor. Give the minimum access needed: viewers read, commenters suggest, editors can change content. Restricted sharing is safer than making a document accessible to anyone with a link. Check the recipient and permissions before sharing and remove access when it is no longer needed.','Create a fictional project folder and upload a practice file. Share it with an authorized peer as viewer, then inspect and adjust permissions. Do not make personal records publicly accessible.','Which role should you choose if someone only needs to read a document?','Viewer.'),
('Google Workspace',2,'Docs and collaborative editing','Collaborate on documents without losing others'' work.','Google Docs supports simultaneous editing, comments and suggestions. Use heading styles and descriptive file names just as in a desktop word processor. Comments discuss a specific passage; suggestions propose changes that an editor can accept or reject. Version history helps identify changes and recover earlier versions. Collaboration requires agreement on who owns the file, who edits and how decisions are recorded. Avoid overwriting a teammate''s work without discussion.','Create a project plan with sections for objective, tasks and deadlines. Invite a peer with suitable permissions. Add a comment, make a suggested edit and review version history if available.','When is Suggesting mode useful?','When changes should be reviewed before becoming part of the document.'),
('Google Workspace',3,'Sheets, Gmail and coordinated work','Connect shared spreadsheets with professional communication.','Google Sheets supports cells, formulas and collaborative editing. Use a table with Task, Owner, Deadline and Status to coordinate work. Protect sensitive ranges and check who can edit. Gmail organizes correspondence through search, labels and threads. Use a clear subject, concise purpose and appropriate attachments or links. Verify Drive permissions before emailing a link. Use BCC for unrelated recipients when appropriate and avoid exposing unnecessary addresses.','Build a shared task tracker with five fictional tasks. Write a professional email explaining the deadline and sharing the tracker with authorized collaborators. Confirm the intended recipient can access it.','Why must link permissions be checked before sending an email?','The recipient may be unable to open the file, or the link may grant more access than intended.'),
('Internet Skills',1,'Search and evaluate information','Find relevant information and judge source reliability.','A browser opens web pages; a search engine finds pages matching a query. Start with precise terms and include useful context such as Rwanda or a relevant year. Quotation marks can locate exact phrases. Evaluate the publisher, author, date, evidence and purpose of a result. Prefer official information or original research for important claims and compare independent sources. Sponsored results and persuasive language are not proof of accuracy. Save useful links and record the date you accessed them.','Choose a fictional business research question, such as how to improve customer record keeping. Compare two credible sources, record their titles, publishers and dates, and write three supported findings.','Why should you compare more than one reliable source?','It helps identify mistakes, outdated information and unsupported claims.'),
('Internet Skills',2,'Professional email and online communication','Communicate clearly and safely through digital channels.','A professional email has a specific subject, a polite greeting, a concise message, the requested action and a signature. To is for primary recipients; CC informs others; BCC hides recipient addresses from one another. Check names, dates, spelling, attachment names and recipients before sending. Avoid sending sensitive information to unknown addresses. When an urgent message requests money, credentials or unusual access, verify it independently. Online meetings benefit from clear agendas, respectful behavior and timely follow-up.','Draft an email asking a training coordinator for information about a fictional workshop. Attach a sample document or mention an authorized link. Review subject, greeting, request and closing before sending to a practice recipient.','What should you do if an unexpected email requests your password?','Do not provide it; verify through an independent trusted channel and report the message if appropriate.'),
('Internet Skills',3,'Online forms and digital services','Use legitimate digital services and verify transactions.','Online forms collect structured information such as names, dates or application details. Verify the service''s official address before entering data, read required fields carefully and check the privacy information. HTTPS encrypts a connection but does not prove the site is legitimate. Avoid sharing one-time codes and payment credentials through unofficial contacts. Review entered data before submission, save the confirmation or reference number and use official support if a transaction fails. Do not submit real applications merely for practice.','Use a practice form with fictional data. Identify required fields, review entries and save a mock confirmation. Research one official digital service without making a real payment or sharing personal data; describe how you would verify its legitimacy.','Does HTTPS alone guarantee a trustworthy service?','No. It protects the connection, but fraudulent websites can also use HTTPS.'),
('Artificial Intelligence',1,'Understanding AI tools','Explain what generative AI can and cannot do.','Artificial intelligence systems perform tasks such as recognizing patterns, classifying information and generating text or images. Generative AI produces outputs based on learned patterns and supplied instructions. It can help draft, summarize, brainstorm and explain, but may invent facts, make arithmetic mistakes or reflect bias. Treat outputs as suggestions, not guaranteed truth. Distinguish AI-generated assistance from your own verified work. Do not assume an AI tool has access to current websites, private documents or local systems.','Ask an available AI tool to explain a familiar office task. Identify one useful suggestion and one statement that requires verification. If an AI tool is unavailable, evaluate a sample generated response provided by a trainer.','Can an AI answer be confident and still incorrect?','Yes. Fluency and confidence are not evidence of factual accuracy.'),
('Artificial Intelligence',2,'Effective prompting','Write clear instructions that produce useful outputs.','A good prompt describes the task, context, audience, constraints and desired format. Instead of saying Write a report, specify: Draft a 150-word weekly activity report for a fictional shop using these three facts, with a short recommendation. Give only information you have permission to share. Iterate by asking for a clearer structure, shorter text or specific corrections. Use examples to clarify formatting. AI output improves when requirements are precise, but verification is still necessary.','Write a vague prompt and an improved prompt for a mock inventory summary. Compare the outputs using clarity, relevance and factual accuracy. Revise the stronger prompt once more.','What five elements can improve a prompt?','Task, context, audience, constraints and desired output format.'),
('Artificial Intelligence',3,'Verification, privacy and responsible use','Detect errors and protect sensitive information.','Verify AI-generated claims against original records, trusted sources and independent calculations. Check dates, names, arithmetic and quotations. AI may provide nonexistent references; open and inspect important sources. Remove personal identifiers, passwords, bank details and confidential business information before using an AI service. Respect copyright and disclose AI assistance when required by a school, employer or client. Make important decisions with appropriate human judgment and do not rely on AI as the sole authority.','Use fictional figures of 12 items at 1500 RWF each. Ask AI to calculate the total and draft a short summary. Verify the correct total of 18000 RWF independently, and record any errors or unsupported claims.','Why should confidential customer records not be pasted into an unapproved AI tool?','They may be processed or retained outside the organization''s approved controls.'),
('Artificial Intelligence',4,'AI-assisted workplace productivity','Use AI to support a task while maintaining human responsibility.','Choose a repetitive low-risk task, such as drafting a meeting agenda, organizing notes or preparing a sample email. Define the expected result and provide nonconfidential input. Ask for a structured draft, review it line by line and correct unsupported details. Use ordinary office software to create the final deliverable. Keep a brief record of the prompt, generated draft and corrections. Evaluate whether the tool actually saved time and improved quality rather than adding hidden errors.','Produce a fictional business report using AI assistance. Include the prompt, verified facts, final document and a correction log showing at least one check. Explain what you did yourself and what the AI helped with.','Who is responsible for the accuracy of a final work document?','The person or organization submitting it, not the AI tool.'),
('Digital Marketing',1,'Audience, offer and campaign objectives','Identify an audience and set measurable goals.','Digital marketing connects a useful offer with people likely to need it. Define an audience by relevant needs, interests and context rather than assuming everyone is a customer. A value proposition explains who the offer helps and what problem it solves. Set a measurable goal such as 20 genuine enquiries during a practice month, rather than vague popularity. Select channels based on audience behavior, available resources and permission to communicate. Do not promise results you cannot support.','Choose a fictional local business. Describe its target audience, value proposition, two possible channels and one measurable campaign objective.','What makes a campaign objective measurable?','It specifies an observable result, a target and a time period.'),
('Digital Marketing',2,'Content planning and brand consistency','Develop content that supports a campaign goal.','A content calendar lists publication dates, channel, topic, format and call to action. Balance educational, informative and promotional messages so posts offer value. Use clear language, consistent brand colors and original or appropriately licensed media. Captions should explain the benefit and next step. Check spelling, facts and accessibility before posting. Do not use identifiable people''s photos without appropriate permission or fabricate testimonials.','Create a seven-day content calendar for a fictional business, including at least three post types and a clear call to action. Draft two example captions and describe the visual content.','Why is a content calendar helpful?','It makes publication consistent and connects each post to the campaign''s purpose.'),
('Digital Marketing',3,'Social media promotion and engagement','Plan ethical promotion and respond professionally.','Organic promotion uses unpaid content and community interaction; paid promotion uses advertising budgets. Choose formats suitable for the message and audience. Respond to questions accurately, acknowledge complaints respectfully and move sensitive conversations to approved private channels. Avoid spam, purchased followers, misleading claims and sharing customer data without permission. Paid campaigns require a budget, audience definition and clear approval; this training does not require spending money.','Draft three sample posts promoting a fictional training event and a response to a mock customer complaint. Identify which questions should be handled privately. Do not publish or spend money for the exercise.','How should a public complaint containing private customer details be handled?','Respond respectfully without repeating sensitive details and direct the customer to an approved private channel.'),
('Digital Marketing',4,'Campaign metrics and evaluation','Calculate basic metrics and use evidence to improve a campaign.','Reach is the number of unique people exposed to content, while impressions count total displays. Click-through rate equals clicks divided by impressions times 100. If a post gets 1000 impressions and 40 clicks, its CTR is 4%. A conversion is a defined desired action, such as an enquiry; a conversion rate must state its denominator. Metrics vary by platform, so compare like with like. Strong reach does not guarantee sales. Review goals, results, costs and lessons learned before changing a campaign.','Using fictional figures of 1000 impressions, 40 clicks and 5 enquiries, calculate CTR (4%) and enquiries per click (12.5%). Summarize the results and recommend one testable improvement. Submit your seven-day calendar and example campaign.','Why must the denominator of a conversion rate be stated?','Different denominators produce different rates and can lead to misleading comparisons.'),
('Cybersecurity',1,'Passwords, MFA and account protection','Protect accounts against common unauthorized access risks.','Use long, unique passwords or passphrases for every important account. A reputable password manager can generate and store them securely. Multifactor authentication adds an additional proof of identity; authenticator apps, passkeys and security keys can provide stronger protection than passwords alone. Keep recovery information up to date and store recovery codes safely. Never share passwords or one-time codes with callers or chat contacts. Use official updates, lock unattended devices and avoid signing into sensitive accounts on untrusted shared devices.','Make a personal safety checklist without writing any real passwords or recovery codes. Identify which fictional accounts need MFA, safe recovery and unique passwords. Practice locking and updating a device when authorized.','Why is reusing a password risky?','A leak from one service can allow attackers to attempt access to other accounts.'),
('Cybersecurity',2,'Phishing, safe browsing and incident response','Recognize suspicious requests and respond safely.','Phishing attempts to trick people into revealing information, opening malicious files or sending money. Warning signs include urgent threats, unusual sender addresses, unexpected attachments, mismatched domains and requests for one-time codes. Verify requests through an independently known official contact, not a phone number in the suspicious message. Avoid opening suspicious links or files. If credentials may be compromised, use a trusted device and official account page to change them, revoke unknown sessions and contact support. Report incidents through approved channels and preserve relevant details.','Analyze this fictional message: Your account will close in 10 minutes. Send your verification code to unlock it. Identify at least three warning signs and write a safe response plan. Complete your safety checklist for submission.','Should you send a verification code to someone who claims to be support?','No. Legitimate account verification codes are for the authorized sign-in process, not for sharing with a caller.'),
('Freelancing',1,'Professional services, profiles and portfolios','Describe a realistic freelance service and show relevant skills.','Freelancing means providing agreed services to clients rather than assuming guaranteed employment. Identify services you can actually deliver, such as document formatting, spreadsheet preparation or presentation design. A profile should explain skills, typical deliverables and evidence of experience honestly. A portfolio demonstrates quality through sample work; use fictional or permission-approved data and label practice projects clearly. Check age requirements, fees and rules of any marketplace before using it. Minors should follow appropriate legal and guardian requirements.','Choose one service from Digital Skills. Write a short professional profile and select three course exercises as portfolio samples, with a title and a description of each. Remove confidential information.','Why should practice projects be clearly labeled?','They demonstrate skill without misleading clients about real paid experience.'),
('Freelancing',2,'Proposals, scope and pricing','Prepare a clear offer with realistic terms.','A proposal describes the client''s need, deliverables, timeline, price, revision limits and assumptions. Scope defines what is included and what is not. Estimate work hours and direct costs before quoting; prices depend on complexity and market conditions. For a fictional example, 4 hours at 3000 RWF plus 2000 RWF in direct costs gives an estimated 14000 RWF before applicable fees or taxes. This is a practice calculation, not a recommended market rate. Agree terms before work begins and document changes in scope.','Draft a proposal for a fictional inventory workbook with five worksheets or fewer. Specify deliverables, estimated hours, price, deadline, two revision rounds and what is excluded. Recalculate the estimate if the client adds a new requirement.','What should happen when a client requests additional work outside the agreed scope?','Discuss and document the revised deliverables, price and timeline before proceeding.'),
('Freelancing',3,'Client communication and safe delivery','Manage work professionally from agreement to handover.','Confirm requirements in writing, set milestones and provide concise updates. Ask focused questions when requirements are unclear. Keep backups and verify the finished deliverable against the agreed scope. Share files through approved channels and protect client information. Use payment methods appropriate to the platform and local requirements; avoid requests to pay upfront fees to obtain a job or disclose financial credentials. Keep transaction records and follow applicable tax and legal obligations. Obtain permission before showcasing client work.','Simulate a complete freelance handover: a proposal, progress update, final delivery message and portfolio sample. Include a checklist for quality, confidentiality and payment safety. Submit your sample profile, proposal and portfolio evidence.','What should you check before delivering a client file?','Confirm it matches agreed requirements, works correctly, contains no unintended confidential data and is shared with the correct recipient.')
) AS v(module_title,position,title,objective,lesson_body,practice,check_question,check_answer)
JOIN public.training_modules m ON m.category='Digital Skills' AND m.title=v.module_title;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.training_lessons l JOIN public.training_modules m ON m.id=l.module_id WHERE m.category='Digital Skills') <> 36 THEN RAISE EXCEPTION 'Expected 36 lessons'; END IF;
 IF EXISTS (SELECT 1 FROM public.training_modules m WHERE m.category='Digital Skills' AND m.sessions<>(SELECT count(*) FROM public.training_lessons l WHERE l.module_id=m.id)) THEN RAISE EXCEPTION 'Lesson count mismatch'; END IF;
END $$;
