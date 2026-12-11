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

-- braf_computer_fundamentals_detailed_lessons
DO $$ BEGIN
 IF (SELECT count(*) FROM public.training_lessons l JOIN public.training_modules m ON m.id=l.module_id WHERE m.category='Digital Skills' AND m.title='Computer Fundamentals' AND l.position BETWEEN 1 AND 4 AND l.updated_at='2026-12-11 12:59:57.162493+00'::timestamptz)<>4 THEN RAISE EXCEPTION 'Computer Fundamentals lessons changed since review'; END IF;
END $$;
UPDATE public.training_lessons l SET objective=v.objective,lesson_body=v.body,practice=v.practice,check_question=v.question,check_answer=v.answer
FROM public.training_modules m, (VALUES
(1,'Computer hardware and operating systems','Distinguish hardware from software; identify input, processing, memory, storage and output components; start a computer, use two applications, save a file and shut down safely.','## Introduction
A computer is an electronic device that follows instructions to turn data into useful information. A small shop in Rwanda can use one to record stock, write receipts, calculate expenses and prepare reports. Digital competence begins with understanding the equipment, not memorizing software menus.

## 1. Hardware and software
Hardware means physical equipment that you can touch. Software means instructions that tell hardware what to do. A keyboard, monitor, processor and storage drive are hardware. Windows, a calculator application and a word processor are software.

The mainboard (motherboard) connects internal components. The processor (CPU) executes instructions. RAM (random access memory) holds the information and programs currently in use. An SSD or hard drive stores files and applications persistently. The power supply or battery provides electricity. A graphics processor helps produce images on screen.

Do not open a computer case or repair electrical components without permission and appropriate training. You can identify external ports, devices and basic system information safely.

## 2. How information moves
Input is information supplied to a computer, such as letters typed on a keyboard. Processing is the work performed on that input. Output is the result, such as text displayed on a screen. Storage allows information to be kept for later use.

[diagram:computer-flow]

Example: A shop assistant enters 5 notebooks at 1,200 RWF each. A spreadsheet uses the CPU to calculate 5 × 1,200 = 6,000 RWF. The screen displays the total. Saving the workbook records it on persistent storage. RAM holds the working information while the spreadsheet is open.

Input devices include a keyboard, mouse, microphone and scanner. Output devices include a monitor, printer and speakers. A touchscreen performs both input and output. A USB flash drive is primarily a storage device.

## 3. RAM, storage and the operating system
Think of RAM as a working desk and storage as a filing cabinet. More RAM gives applications room to work with information at the same time, while storage determines how much data can be kept. Saving a file is important even if a program has automatic recovery. An unsaved change may be lost when power fails.

An operating system (OS) manages files, devices, memory, user accounts and application execution. Windows, macOS and Linux are examples. An application performs a particular task. A browser displays websites; a word processor creates documents; a spreadsheet calculates and organizes numerical data.

A desktop is a working area with windows and shortcuts. A taskbar or dock helps you switch applications. A file manager helps you locate documents and folders. A shortcut points to an application or file; it is not necessarily a separate copy.

## 4. Guided tutorial: start, work and shut down
1. Inspect the computer and cables. Make sure the device is dry, stable and ventilated.
2. Turn it on using the power button. Sign into an authorized account. Never share your password.
3. Locate the desktop, taskbar or dock, and application launcher.
4. Open a text editor, type "BRAF Computer Fundamentals Practice" and save it as a practice document.
5. Open a calculator application and calculate 5 × 1,200. Compare the displayed result with 6,000 RWF.
6. Switch back to the text editor and record the result. Save again.
7. Close both applications and reopen the saved file to confirm that it exists.
8. Close applications, save any remaining work and use the operating system''s shutdown menu. Do not interrupt an active update.

Menu names vary between Windows, macOS and Linux. On shared equipment, follow the trainer''s sign-in and shutdown instructions.

## 5. Worked example: choosing the right tool
A fictional business owner asks you to prepare a one-page activity report and calculate total sales. Use a word processor for the report and a spreadsheet or calculator for calculations. Save the report as an editable document; export a PDF when a fixed layout is needed. If the spreadsheet is slow, close unused applications before considering other changes. Do not buy additional hardware simply because one application is slow.

## 6. Common mistakes and safe habits
- Confusing RAM with storage: a document saved on a drive remains after shutdown; RAM is temporary.
- Pressing the power button to force a shutdown when the computer is working normally: use the operating system''s menu.
- Blocking ventilation or placing drinks next to equipment: keep the workstation clean and dry.
- Installing unknown applications: obtain approval and use official sources.

## Summary
A computer receives input, processes data, produces output and stores information. Hardware performs the work, software provides instructions and the operating system coordinates the equipment. Protect your work by saving regularly and shutting down safely.','## Guided practice
Identify at least five external components on an authorized computer. Classify each as input, output, storage or another hardware component. Complete the start-work-shutdown tutorial from the study notes.

## Independent task
1. Open a text editor and prepare a one-page record of a fictional shop''s transaction: 8 pens at 300 RWF each.
2. Use a calculator to find the total. Record the formula, the result and the application used.
3. Save the file in your practice location, close it and reopen it.
4. Write two sentences explaining the difference between RAM and persistent storage.
5. Explain how you would safely shut down the computer.

## Expected evidence
A saved practice document containing the component list, calculation and explanation. The correct transaction total is 2,400 RWF.

## Trainer checklist (suggested: 10 marks)
- Hardware and software identification: 3 marks.
- Correct application use and calculation: 2 marks.
- Saving and reopening a document: 3 marks.
- Safe operation and clear explanation: 2 marks.

The trainer should observe the actual operations where possible. These marks are a suggested review guide, not an automatically recorded grade.','1. What is the difference between hardware and software?
2. Classify a keyboard, monitor and SSD.
3. Why may unsaved edits disappear after a power failure?
4. Which software coordinates hardware and applications?
5. What is the safest normal way to turn off a computer?','1. Hardware is physical equipment; software consists of instructions and programs.
2. Keyboard: input. Monitor: output. SSD: persistent storage.
3. Unsaved changes may exist only in temporary memory.
4. The operating system.
5. Save work, close applications and use the operating system''s shutdown command.'),
(2,'Typing and keyboard productivity','Use a comfortable typing posture; identify common keyboard areas; type accurately; select, copy, cut, paste, undo and save text; measure typing accuracy without sacrificing quality.','## Introduction
Typing is an everyday digital skill. Whether preparing customer records, an email or a report, accurate text entry saves time and prevents errors. The goal is first to produce correct work, then gradually increase speed.

## 1. Keyboard layout
A keyboard includes letter keys, number keys, punctuation, modifier keys, navigation keys and sometimes a separate numeric keypad. The QWERTY layout is common, but other layouts exist. Verify your keyboard language before typing.

The home row on a QWERTY keyboard contains A S D F and J K L ;. The small raised marks on F and J help guide the index fingers. Rest your fingers lightly rather than pressing them down. Use the thumbs for the spacebar.

[diagram:keyboard]

Shift helps produce capital letters or a key''s upper symbol. Caps Lock switches letter capitalization until turned off. Enter begins a new paragraph in many text editors. Backspace deletes the character before the cursor; Delete commonly removes the character after the cursor or selected content. Tab can move between fields or insert indentation, depending on the application.

## 2. Posture and accuracy
Sit with your feet supported, shoulders relaxed and wrists in a comfortable neutral position. Place the screen at a readable height and distance. Adjust equipment to your needs; accessibility features, alternative keyboards or speech-to-text may be helpful. Take short breaks and do not force speed when you feel discomfort.

Start by typing small groups of letters, then words, numbers and complete sentences. Look at the screen when possible. Read each line before moving on. A missed digit in a phone number, stock quantity or price can cause a real business error.

## 3. Selecting and editing text
The cursor shows where new text will appear. Click inside text to position it. Drag over text to select it, or hold Shift while using arrow keys. Once selected, text can be copied, moved, formatted or deleted.

Copy keeps the original text and places a copy on the clipboard. Cut removes the selected text when completed and places it on the clipboard. Paste inserts clipboard content at the current position. Undo reverses a recent action when the application supports it.

## 4. Essential keyboard shortcuts
- Ctrl+C: copy selected content.
- Ctrl+X: cut selected content.
- Ctrl+V: paste clipboard content.
- Ctrl+Z: undo a recent edit.
- Ctrl+A: select all in the current document or field.
- Ctrl+S: save the current document.
- Ctrl+F: find text in many applications.
- Alt+Tab: switch between open Windows applications.

Many macOS shortcuts use Command instead of Ctrl; switching applications commonly uses Command+Tab. Shortcuts vary with software and operating systems. Check the application''s menus or accessibility settings if a shortcut behaves differently.

## 5. Guided tutorial: edit a business note
1. Open a text editor and type "BRAF Practice Shop" on the first line.
2. Type "We sell notebooks and pens. We serve customers respectfully." on the second line.
3. Select the first sentence. Copy it and paste a copy below the existing paragraph.
4. Select the duplicate sentence, cut it, and paste it at another position.
5. Use Undo to reverse the last edit. Check what changed.
6. Find the word "customers" using the application''s Find feature.
7. Correct any spelling or punctuation mistakes. Save the document under a clear filename.
8. Close and reopen it, then confirm all required text is present.

## 6. Worked example: measuring accuracy
Suppose you type a practice passage of 200 target characters in two minutes and 190 are correct. Your character accuracy is 190 ÷ 200 × 100 = 95%. A rough gross typing-speed estimate using five characters per standard word is 200 ÷ 5 ÷ 2 = 20 words per minute. Different typing tests use different scoring methods; record the method rather than comparing unlike scores.

Record the time, the number of target characters and the number typed correctly. Repeat the same exercise and try to improve accuracy before speed.

## 7. Common mistakes
- Copying without selecting the intended text.
- Pasting over a selection unintentionally.
- Leaving Caps Lock on.
- Typing a price or reference number without checking it.
- Forgetting to save before closing.

## Summary
Efficient typing combines accuracy, comfortable posture and correct editing operations. Keyboard shortcuts are tools for saving time, not substitutes for checking your final work.','## Guided practice
Complete the business-note tutorial. Practice A S D F and J K L ; slowly, followed by short words and numbers. Use a comfortable keyboard layout and take breaks.

## Independent task
1. Type a 100-word introduction for a fictional local business, including three prices in RWF and a sample date.
2. Correct spelling and punctuation. Copy a sentence, move another with Cut and Paste, and use Undo once.
3. Record your practice time and accuracy using the method described in the study notes.
4. Save your document as Typing_Practice_v01.txt or .docx, depending on the application. Reopen and inspect it.
5. Explain the difference between Copy, Cut and Paste and list four useful shortcuts.

## Expected evidence
The saved typed passage and a short practice log showing time, accuracy method and editing operations.

## Trainer checklist (suggested: 10 marks)
- Accurate, readable text and numerical entries: 4 marks.
- Selection, clipboard and Undo demonstration: 3 marks.
- Save and reopen correctly: 2 marks.
- Honest practice log: 1 mark.

Assess the quality of the finished text and the editing process. Do not disadvantage learners who use approved accessibility tools.','1. What is the difference between Backspace and Delete in a typical text editor?
2. Which shortcut usually saves a Windows document?
3. What is the difference between Copy and Cut?
4. If 95 of 100 target characters are correct, what is the accuracy?
5. Why should numerical entries be checked after typing?','1. Backspace usually deletes before the cursor; Delete usually deletes after it or deletes selected content.
2. Ctrl+S.
3. Copy keeps the original; Cut removes the selected content when the operation is completed and places it on the clipboard.
4. 95 ÷ 100 × 100 = 95%.
5. An incorrect digit can change a price, quantity, date or reference number.'),
(3,'Files, folders and backups','Create an organized folder structure; identify file formats; name and locate files; distinguish copying, moving and deleting; make a separate backup and verify that it can be restored.','## Introduction
Good file organization is essential in every office. If invoices, customer records and reports cannot be found, the business loses time. A reliable structure also makes it easier to work with colleagues and recover from accidental deletion.

## 1. Files and folders
A file stores information. Examples include documents, photographs and spreadsheets. A folder groups files and other folders. A path identifies where a file is located, such as Documents/BRAF_Practice/Reports/Activity_Report_v01.docx. Windows commonly displays backslashes between folder names; other systems often use forward slashes.

A file extension identifies a format or type. Common examples:
- .txt: plain text.
- .docx: editable Word document.
- .xlsx: Excel workbook.
- .pptx: PowerPoint presentation.
- .pdf: portable document format.
- .jpg and .png: image files.

Changing a filename extension does not convert the file''s format. Use Save As or Export in an appropriate application to convert it. Be cautious with unexpected executable files and unfamiliar attachments.

## 2. A professional folder structure
Plan a structure based on activities, not random file names. For a small business, separate invoices, inventory, reports and administration. Use access permissions appropriate to the information stored. The practice structure below contains only fictional learning data.

[diagram:folder-tree]

Use meaningful names that identify the subject, date and version, for example Inventory_2026-12_v01.xlsx. Avoid ambiguous names such as New File or Final-final. Use YYYY-MM-DD dates when helpful because they sort naturally. Keep naming rules consistent across the team. Do not put sensitive personal details into filenames unnecessarily.

## 3. Copy, move, rename and delete
Copy creates a separate copy in the destination while retaining the original. Move relocates an item. Rename changes the name without changing the content. Delete removes a file from its current location; some deletions go to a recycle bin or trash, while others may be permanent. Verify the selected file and destination before making a change.

Use the file manager to view a folder''s contents and search by filename, extension or modified date. If a file seems missing, check whether the file was moved, saved under another name or located in a different account.

## 4. Guided tutorial: organize practice records
1. Open File Explorer on Windows or the file manager available on your device.
2. In your authorized Documents location, create a folder called BRAF_Practice.
3. Inside it, create Documents, Spreadsheets and Presentations.
4. Create a sample text file in Documents named Activity_Report_v01.txt. Type three fictional activity records and save.
5. Copy the file to a temporary practice folder. Confirm that both the source and destination exist.
6. Rename the copied file Activity_Report_v02.txt and move it to Documents if that matches your plan.
7. Search for the report by name and open the intended version.
8. Create a disposable file and practice deletion and restoration from the recycle bin, if supported. Never use real business records for deletion practice.

## 5. Backups and recovery
A backup is a separate, recoverable copy of information. A shortcut is not a backup. Copying a file to another folder on the same drive may protect against one accidental edit but not drive failure. A useful backup strategy uses separate storage, and for important information an additional approved offsite or cloud backup. The 3-2-1 principle is three copies of data, on two different storage types, with one copy offsite.

Cloud synchronization is not always a backup: unwanted changes and deletions may synchronize too. Use approved backup or version-history features, follow your organization''s security requirements and test recovery periodically.

For a separate practice backup, use an authorized external device or approved cloud folder. Copy the practice folder to the destination, confirm the files are present and open one restored copy. Safely eject external storage when required. Never upload confidential customer information to an unapproved account.

## 6. Worked example: version control
A fictional shop updates its monthly budget. The original is Budget_2026-12_v01.xlsx. After reviewing costs, the shop saves Budget_2026-12_v02.xlsx. Both versions have clear names, but only the approved version should be used for official reporting. A separate backup retains a recoverable copy if the working drive fails.

## 7. Common mistakes
- Saving documents in random download folders.
- Changing an extension to try to convert the format.
- Confusing shortcuts with independent copies.
- Deleting the only available copy.
- Keeping backups without ever testing restoration.

## Summary
A file structure should make information easy to find, identify and recover. Use consistent names, safe file operations and separate backups. Verify restoration before relying on a backup.','## Guided practice
Create the BRAF_Practice structure, copy and rename a sample document, search for it, and practice restoring a disposable file where supported.

## Independent task
1. Organize the typing exercise from Lesson 2 inside BRAF_Practice/Documents.
2. Create three fictional inventory entries in a plain-text or spreadsheet file and save it inside Spreadsheets.
3. Save a sample presentation outline inside Presentations.
4. Make a separate backup using authorized storage. Restore one sample file to a temporary folder and open it to confirm its contents.
5. Write down the original and backup locations, the file naming convention and the restoration result. Do not share private paths containing personal information unnecessarily.

## Expected evidence
An organized practice folder, consistently named files, and a written backup and recovery record.

## Trainer checklist (suggested: 10 marks)
- Logical folder structure and naming: 3 marks.
- Correct file operations and locating records: 3 marks.
- Separate backup and successful restoration: 3 marks.
- Clear explanation of a shortcut versus a backup: 1 mark.

If no separate storage is available, demonstrate the copy-and-restore procedure locally and clearly identify that limitation; complete a genuine separate backup when authorized storage is available.','1. What is the purpose of a folder?
2. Does renaming report.txt to report.pdf convert it into a PDF?
3. How does moving differ from copying?
4. Why is a shortcut not a backup?
5. What does the 3-2-1 backup principle mean?','1. A folder groups files and other folders.
2. No. Export or convert the file using appropriate software.
3. Moving relocates the item; copying retains the original and creates another copy.
4. It points to the original and cannot restore it if it is lost.
5. Three copies of data, on two different storage types, with one copy offsite.'),
(4,'Basic troubleshooting and safe maintenance','Identify common computer faults; check safe causes systematically; protect work before restarting; maintain a device safely; document and escalate problems; demonstrate the complete module''s practical skills.','## Introduction
Computer problems are common and do not always require advanced repair. A professional user identifies the problem, checks safe causes, protects important information and records what happened. Avoid random fixes that could create additional damage.

## 1. A systematic troubleshooting method
A symptom is what you observe, such as no sound, slow response or a missing file. A cause is the underlying reason. Do not assume that the first possible cause is correct.

[diagram:troubleshoot]

Identify the symptom and note when it began. Check whether the issue affects one application or the entire device. Start with simple, reversible checks. Change one thing at a time and test the result. If the problem persists, record your findings and contact an authorized technician or support service.

## 2. Common symptoms and safe checks
### Computer does not appear to start
Check that the power source is available and that the approved charger or power cable is correctly connected. On a laptop, check whether the battery indicator shows charging. Check whether a monitor is switched on and using the correct input. Do not open a power supply, touch damaged cables or attempt electrical repairs.

### No sound
Check the volume, mute setting, selected audio output and headphone connection. Test with a known safe audio file at a comfortable volume. If the device is shared, follow its usage rules.

### Internet connection fails
Check whether airplane mode is enabled, whether Wi-Fi is on and whether you are connected to the authorized network. Try another known safe website or ask whether other approved devices have the same problem. Avoid entering passwords into unfamiliar network portals. Contact the network administrator before changing router or security settings.

### An application becomes unresponsive
Give it a reasonable opportunity to finish. If possible, save work and close unnecessary applications. Follow the operating system''s normal close or task-management procedure if needed; forcing a process to close can discard unsaved work. Restart the computer normally only after checking that important work is saved and updates are not being interrupted.

### A file is missing
Search for the filename, check recent files, inspect the intended folder, and look in the recycle bin or approved backup. Verify whether the file was stored under another account or device. Avoid installing unknown file-recovery programs.

## 3. Safe maintenance habits
Keep the workstation dry and ventilated. Clean external surfaces using the manufacturer''s approved instructions, with the device safely powered off when required. Install software and security updates from official sources according to the organization''s policy. Save work and prepare for a restart before updating.

Monitor available storage through the operating system''s settings. Remove only files you recognize and are authorized to remove. Never delete unfamiliar system folders to create space. Use approved security tools, avoid untrusted downloads and regularly verify backups. Do not disable security controls simply to make a task easier.

## 4. Guided tutorial: troubleshoot two simulated issues
1. Open an authorized audio file and confirm that it plays.
2. Mute the device using its normal control. Describe the symptom without stating the cause.
3. Check volume and output settings. Restore the normal sound setting and test again.
4. Create a disposable sample text file. Move it into a different practice folder.
5. Use search and the file manager to locate the file. Return it to its intended folder.
6. Record each issue, the checks you performed, the action taken and the final result.
7. Save your troubleshooting log and reopen it.

Do not simulate problems by disabling security software, disconnecting critical equipment or deliberately installing malicious software.

## 5. Worked example: reporting a problem
A fictional shop''s report does not print. First confirm that the document opens and that the correct printer is selected. Check whether the printer is powered on and whether it displays a paper or ink warning. Record the error message and the checks already made. If the fault remains, contact the responsible technician. Do not repeatedly send confidential print jobs to unknown printers.

A useful support report includes the date, device or application, symptom, relevant error message, steps attempted, result and the assistance requested. Do not include passwords or private customer records in screenshots or logs.

## 6. Final module review
You should now be able to identify hardware and software, operate a computer safely, type and edit text, organize files and recover a backup. These skills support the next Digital Skills modules, including Word and Excel.

## Summary
Troubleshooting begins with a clear symptom and safe checks, followed by testing and documentation. Protect information before making changes. Ask for authorized assistance when a problem exceeds your knowledge or permissions.','## Guided practice
Complete the muted-audio and misplaced-file simulations using authorized equipment. Record the result of each check.

## Independent task: module competency project
A fictional local business needs an organized practice workstation and basic operating procedures.

1. Identify five computer components and explain the roles of hardware, software, RAM and persistent storage.
2. Type and proofread a short business report. Use copy, paste, find and save.
3. Organize your report and sample records in BRAF_Practice with clearly named subfolders.
4. Create and verify a separate backup. Restore one file and check its contents.
5. Resolve two safe simulated issues, such as muted sound and a misplaced practice file. Document the symptoms, actions and results.
6. Prepare a concise final written reflection explaining what you learned and what you would ask a technician to handle.

## Submission requirements
Submit your module assignment in My learning. Include the written reflection and, if available, an authorized evidence link to the practice files or screenshots. Do not expose passwords, customer information or personal data. A trainer can also verify practical work in person.

## Suggested final marking rubric (100 marks)
- Hardware identification and safe computer operation: 20 marks.
- Typing, editing and accurate document preparation: 20 marks.
- File structure, naming and reliable file operations: 25 marks.
- Backup and successful recovery demonstration: 20 marks.
- Troubleshooting method and documentation: 15 marks.

Suggested competency standard: 70/100, with safe operation and demonstrated file recovery essential regardless of total marks. The administrator should approve only verified work or request revision with specific feedback. This rubric is advisory; the current platform records approval or revision, not automatic numerical grades.','1. What is the difference between a symptom and a cause?
2. What two simple checks should you make if there is no sound?
3. What should you do before restarting an application or computer?
4. Why should you not delete unfamiliar system files to free space?
5. What should a useful troubleshooting report contain?','1. A symptom is the observed problem; a cause is the underlying reason.
2. Check mute or volume and the selected audio output or headphone connection.
3. Save important work, check whether a task or update is still running and use normal restart procedures.
4. System files may be required by the operating system or applications.
5. Date, affected device or application, symptom, error message if any, checks performed, result and assistance needed.')
) AS v(position,title,objective,body,practice,question,answer)
WHERE m.id=l.module_id AND m.category='Digital Skills' AND m.title='Computer Fundamentals' AND l.position=v.position AND l.title=v.title;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.training_lessons l JOIN public.training_modules m ON m.id=l.module_id WHERE m.category='Digital Skills' AND m.title='Computer Fundamentals' AND length(l.lesson_body)>2000 AND length(l.practice)>700)<>4 THEN RAISE EXCEPTION 'Computer Fundamentals lesson expansion incomplete'; END IF;
END $$;
-- braf_computer_basics_reference_and_mcqs
DO $$ BEGIN
 IF (SELECT count(*) FROM public.training_lessons l JOIN public.training_modules m ON m.id=l.module_id WHERE m.category='Digital Skills' AND m.title='Computer Fundamentals' AND l.position IN (1,3) AND l.updated_at='2026-12-11 13:10:01.367191+00'::timestamptz)<>2 THEN RAISE EXCEPTION 'Lessons changed since review'; END IF;
END $$;
UPDATE public.training_lessons l SET lesson_body=replace(l.lesson_body,E'\n## Summary',E'\n\n'||'## 8. Historical evolution of computers
The uploaded reference organizes computing history around several milestones. The abacus is an ancient manual counting aid. Blaise Pascal developed the Pascaline, a mechanical calculator, in 1642. Charles Babbage described the Analytical Engine in the nineteenth century (1830s); its programmable design anticipated general-purpose computing, although the machine was never completed. ENIAC, publicly unveiled in 1946, was a pioneering general-purpose electronic computer.

The stored-program principle means that instructions and data can be stored in memory. John von Neumann''s 1945 EDVAC draft described ideas developed with the ENIAC group; it was a collaborative development, not a single-person invention.

## 9. Generations of computers
[diagram:computer-generations]

The following five-generation model is the conventional teaching framework used in the reference. Its dates are approximate and overlap; they are not strict historical boundaries.
- First (approximately 1940–1956): vacuum tubes; large equipment, high power consumption and low-level programming. Example: ENIAC.
- Second (approximately 1956–1963): transistors replaced vacuum tubes in many systems, improving size and reliability. Example: IBM 1401.
- Third (approximately 1964–1971): integrated-circuit era; increasingly capable software and operating systems. IBM System/360 is associated with this era, although its original machines used IBM Solid Logic Technology modules rather than conventional monolithic ICs.
- Fourth (1971 onward): microprocessors enabled increasingly affordable personal computers. The Intel 4004 is a landmark 1971 microprocessor.
- Fifth (a teaching category for present and future developments): AI, machine learning, robotics and emerging quantum computing. These are overlapping fields; modern AI also runs on microprocessor-based systems.

## 10. Classification of computers
### By size and workload
Supercomputers perform large scientific calculations, weather modelling and research. Mainframes handle large transaction workloads and reliable multiuser operations, including banking. Minicomputers were historically midrange multiuser machines used in business and control systems. Microcomputers include desktops and laptops built around microprocessors. A smartphone is also a personal computing device.

### By processor and purpose
A single-processor system has one physical processor; a multiprocessor system has more than one. A modern processor can contain multiple cores, so the number of cores is not necessarily the number of physical CPUs. General-purpose computers run many different applications. Special-purpose systems are designed for a defined function, such as a calculator or embedded controller. An ATM uses computing equipment for a dedicated banking function.

### By how data is represented
Analog computers operate on continuously varying quantities. Digital computers represent information using discrete values (usually binary digits). Hybrid systems combine analog and digital computation. This additional explanation prepares learners for the reference''s questions about analog and hybrid computers.

## 11. Applications of computers
In education, computers support e-learning and classroom presentation. In healthcare, they manage electronic health records and support clinical tools; access requires proper authorization. Banking uses computer systems to process transactions, including ATM services. Businesses use spreadsheets, billing, inventory and communication tools. Engineering uses computer-aided design (CAD), for example AutoCAD. Scientific and defense applications may use computer simulation; simulations are also used in other sectors. Entertainment uses digital audio, games and video editing.

## 12. CPU, communication and specialized devices
The CPU''s Arithmetic Logic Unit (ALU) performs arithmetic and logical operations. Its Control Unit (CU) coordinates instruction execution and data movement. Registers hold small quantities of data within the CPU. Main memory stores working instructions and data. In the stored-program model, the CPU retrieves instructions, interprets them and executes them. Input and output units exchange information with the user and external equipment. Communication devices enable exchange over networks, such as Ethernet, Wi-Fi or Bluetooth.

A webcam captures images; a scanner converts a physical document into a digital image; a microphone captures sound. Optical character recognition (OCR) converts images of text into editable or searchable text and is a software process, often used after scanning. A joystick is a directional input controller often used in games. A light pen is a historical pointing input device for compatible displays. Magnetic ink character recognition (MICR) reads specially printed characters, historically on bank cheques. A projector displays enlarged visual output, and a printer produces a physical hard copy. A modem both sends and receives communication data.

## Reference and scope
Adapted from the supplied Computer Basics with MCQS.pdf, pages 1–5 and related MCQs on pages 6–16. Historical dates and generation boundaries are presented as a simplified model, with supplementary clarification from the Computer History Museum computing timeline and the Stanford Encyclopedia of Philosophy''s Modern History of Computing. The practical examples and safe-operation tutorials are BRAF learning activities.'||E'\n\n## Summary'), objective='Explain computer history and generations, classifications and applications; identify CPU, memory, input, output and communication components; operate a computer safely.'
FROM public.training_modules m WHERE m.id=l.module_id AND m.category='Digital Skills' AND m.title='Computer Fundamentals' AND l.position=1;
UPDATE public.training_lessons l SET lesson_body=replace(l.lesson_body,E'\n## Summary',E'\n\n'||'## 8. Primary and secondary storage
The reference distinguishes working memory from longer-term storage. Primary memory and CPU-local memory support processing; they are generally faster and smaller than secondary storage. Not all primary memory is volatile. Volatile memory requires power to retain its contents; non-volatile memory keeps its contents without continuous power.

[diagram:memory-hierarchy]

- Registers: very small, fast storage within a CPU used for current instructions, operands and results.
- Cache: fast memory holding frequently or recently used data and instructions close to the CPU. L1 and L2 are common cache levels.
- RAM (Random Access Memory): working memory used by active programs; ordinary system RAM is volatile.
- ROM (Read-Only Memory): non-volatile memory used for fixed instructions or firmware. Modern firmware, including BIOS/UEFI implementations, is commonly stored in rewritable non-volatile flash rather than literal unchangeable ROM.
- Secondary storage: non-volatile devices that retain files and programs, such as HDDs, SSDs, USB drives, SD cards and optical discs (CD/DVD). Persistent storage does not mean indestructible or guaranteed permanent.

## 9. Types of ROM
Traditional mask ROM is manufactured with fixed content. PROM (Programmable Read-Only Memory) can be programmed once. EPROM (Erasable Programmable Read-Only Memory) can be erased using ultraviolet light and programmed again. EEPROM (Electrically Erasable Programmable Read-Only Memory) can be erased and programmed electrically. Flash memory is a related non-volatile technology generally erased in blocks.

Learners do not need to open a computer or handle memory chips to complete this lesson. These concepts explain why computers need both working memory and persistent storage.

## 10. Worked memory example
When a learner opens an inventory workbook, its saved file is read from storage into working memory. The CPU uses registers and cache during calculations; RAM holds active information. Saving writes the updated workbook back to storage. After a normal shutdown the saved file remains available, but ordinary RAM loses its contents. A backup provides another recoverable copy if the working storage fails.

### Guided theory exercise
Compare registers, cache, RAM, ROM/firmware and SSD using three headings: role, typical speed relative to the others, and whether information is retained without power. Explain which component holds your saved document and which holds its active working copy.

## Reference
Adapted from Computer Basics with MCQS.pdf, pages 3–5 and memory questions on pages 10–16. Supplementary clarification distinguishes volatile RAM from non-volatile ROM, firmware flash and secondary storage.'||E'\n\n## Summary'),objective='Compare primary memory and secondary storage, RAM, ROM, cache, registers and ROM variants; organize files and demonstrate verified backup recovery.'
FROM public.training_modules m WHERE m.id=l.module_id AND m.category='Digital Skills' AND m.title='Computer Fundamentals' AND l.position=3;
UPDATE public.training_modules SET topics='Computer history and generations; classification and applications; CPU architecture and communication; hardware, operating systems, input/output devices; memory and storage; typing, file management, backups and safe troubleshooting.' WHERE category='Digital Skills' AND title='Computer Fundamentals';
CREATE TABLE public.training_practice_questions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 module_id uuid NOT NULL REFERENCES public.training_modules(id) ON DELETE RESTRICT,
 position integer NOT NULL CHECK(position BETWEEN 1 AND 500),
 topic text NOT NULL CHECK(length(btrim(topic)) BETWEEN 1 AND 100),
 question text NOT NULL CHECK(length(btrim(question)) BETWEEN 1 AND 1500),
 options text[] NOT NULL CHECK(array_ndims(options)=1 AND array_lower(options,1)=1 AND cardinality(options)=4 AND array_position(options,NULL) IS NULL AND length(btrim(options[1])) BETWEEN 1 AND 500 AND length(btrim(options[2])) BETWEEN 1 AND 500 AND length(btrim(options[3])) BETWEEN 1 AND 500 AND length(btrim(options[4])) BETWEEN 1 AND 500 AND options[1]<>options[2] AND options[1]<>options[3] AND options[1]<>options[4] AND options[2]<>options[3] AND options[2]<>options[4] AND options[3]<>options[4]),
 correct_index integer NOT NULL CHECK(correct_index BETWEEN 0 AND 3),
 explanation text NOT NULL CHECK(length(btrim(explanation)) BETWEEN 1 AND 3000),
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(module_id,position)
);
ALTER TABLE public.training_practice_questions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_practice_questions FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.training_practice_questions TO anon,authenticated;
GRANT INSERT(module_id,position,topic,question,options,correct_index,explanation,status) ON public.training_practice_questions TO authenticated;
GRANT UPDATE(position,topic,question,options,correct_index,explanation,status) ON public.training_practice_questions TO authenticated;
CREATE POLICY "Public published practice questions" ON public.training_practice_questions FOR SELECT TO anon,authenticated USING (status='published' AND EXISTS (SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.status='published'));
CREATE POLICY "Admin read practice questions" ON public.training_practice_questions FOR SELECT TO authenticated USING ((SELECT braf_private.is_admin()));
CREATE POLICY "Admin create practice questions" ON public.training_practice_questions FOR INSERT TO authenticated WITH CHECK ((SELECT braf_private.is_admin()));
CREATE POLICY "Admin edit practice questions" ON public.training_practice_questions FOR UPDATE TO authenticated USING ((SELECT braf_private.is_admin())) WITH CHECK ((SELECT braf_private.is_admin()));
CREATE TRIGGER training_practice_questions_updated BEFORE UPDATE ON public.training_practice_questions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.training_practice_questions(module_id,position,topic,question,options,correct_index,explanation,status)
SELECT m.id,v.position,v.topic,v.question,v.options,v.correct_index,v.explanation,'published'
FROM (VALUES
(1,'History','Which ancient manual counting aid is mentioned in the reference?',ARRAY['ENIAC','Abacus','Pascaline','Analytical Engine'],1,'The abacus is a manual counting aid, not an electronic computer.'),
(2,'History','Who designed the Analytical Engine?',ARRAY['Alan Turing','Charles Babbage','Bill Gates','Steve Jobs'],1,'Babbage described a programmable mechanical computing design in the 1830s.'),
(3,'History','Which device did Blaise Pascal develop in 1642?',ARRAY['ENIAC','Abacus','Pascaline','IBM 1401'],2,'The Pascaline was an early mechanical calculator.'),
(4,'Generations','Which technology characterizes the first generation in the five-generation model?',ARRAY['Vacuum tubes','Transistors','Integrated circuits','Microprocessors'],0,'First-generation electronic machines used vacuum tubes.'),
(5,'Generations','Which generation is associated with the introduction of microprocessors?',ARRAY['First','Second','Third','Fourth'],3,'The fourth generation is associated with microprocessors from the 1970s.'),
(6,'Architecture','Whose 1945 EDVAC draft described stored-program computing ideas developed with the ENIAC group?',ARRAY['Alan Turing','John von Neumann','Steve Jobs','Charles Babbage'],1,'Von Neumann''s draft described the collaborative stored-program design ideas.'),
(7,'Generations','Which generation is conventionally associated with transistor-based computers?',ARRAY['First','Second','Third','Fourth'],1,'Transistors became characteristic of second-generation computers.'),
(8,'Generations','Which generation is conventionally associated with integrated-circuit technology?',ARRAY['Second','Third','Fourth','Fifth'],1,'The integrated-circuit era is described as the third generation in the reference.'),
(9,'Generations','In the reference''s teaching framework, which category emphasizes AI and emerging technologies?',ARRAY['Second','Third','Fourth','Fifth'],3,'The fifth generation is a conventional teaching category, not a strict modern hardware classification.'),
(10,'Generations','Which component placed central processing functions on a chip?',ARRAY['Magnetic core memory','Vacuum tube','Microprocessor','Mechanical gear'],2,'A microprocessor implements a CPU on an integrated circuit.'),
(11,'Classification','Which name belongs to a family of supercomputers?',ARRAY['Apple Mac','Raspberry Pi','PARAM','Desktop calculator'],2,'PARAM is a family of high-performance computing systems.'),
(12,'Classification','Historically, minicomputers were best described as what?',ARRAY['Only handheld devices','Personal-only calculators','Large-scale mainframes','Midrange multiuser systems'],3,'Minicomputers served intermediate multiuser and control workloads.'),
(13,'Classification','Which category includes ordinary personal desktop and laptop computers?',ARRAY['Mainframe','Minicomputer','Microcomputer','Supercomputer'],2,'Personal desktops and laptops are examples of microcomputers.'),
(14,'Classification','Which type operates on continuously varying quantities?',ARRAY['Digital','Analog','Hybrid only','None'],1,'Analog computing uses continuous physical quantities.'),
(15,'Classification','Which term describes a system combining analog and digital computation?',ARRAY['Hybrid','Mini','Mainframe','Super'],0,'Hybrid computing combines analog and digital approaches.'),
(16,'Applications','Which of these sectors uses computers?',ARRAY['Education','Banking','Healthcare','All three'],3,'Computers support learning, transactions and health information systems.'),
(17,'Applications','Which named application is commonly used for computer-aided engineering drawings?',ARRAY['Word','Photoshop','AutoCAD','Excel'],2,'AutoCAD is computer-aided design software.'),
(18,'Applications','Which task is an example of computer simulation?',ARRAY['Typing a greeting','Printing a blank page','Modelling a system''s behaviour','Renaming a folder'],2,'Simulation models the behaviour of a real or proposed system in many sectors.'),
(19,'Applications','Which task is central to computerized banking?',ARRAY['Printing novels','Changing wallpaper','Processing transactions','Organizing music'],2,'Banking systems process and record financial transactions.'),
(20,'Applications','A manufacturer tracking quantities of materials is using computers for what?',ARRAY['Entertainment','Inventory control','Word prediction','Screen projection'],1,'Inventory control tracks stock quantities, movements and availability.'),
(21,'Architecture','Which is software rather than a main functional hardware unit in the basic block diagram?',ARRAY['Input unit','Output unit','Compiler','Memory unit'],2,'A compiler translates source code; it is software.'),
(22,'Architecture','Where is the Arithmetic Logic Unit located?',ARRAY['Secondary storage','CPU','Printer','Keyboard'],1,'The ALU is a functional component of the CPU.'),
(23,'Architecture','Which CPU component coordinates instruction execution?',ARRAY['ALU','Control Unit','External hard drive','Scanner'],1,'The Control Unit directs and coordinates CPU operations.'),
(24,'Memory','Which component normally holds active programs and working data in system memory?',ARRAY['ALU','Control Unit','RAM','Optical disc'],2,'Ordinary system RAM provides volatile working memory.'),
(25,'Architecture','What does CPU stand for?',ARRAY['Central Processing Unit','Control Program Unit','Computer Printing Unit','Central Program Unit'],0,'CPU stands for Central Processing Unit.'),
(26,'Memory','Which example is ordinary main working memory?',ARRAY['RAM','DVD','CD','Hard disk'],0,'RAM is main working memory; the other choices are secondary storage.'),
(27,'Memory','Which named type retains firmware or fixed instructions without power?',ARRAY['Ordinary RAM','ROM','Volatile cache','Volatile registers'],1,'ROM is non-volatile; modern firmware often uses flash memory.'),
(28,'Memory','Which is generally faster to access than ordinary system RAM among these options?',ARRAY['Hard disk','DVD','CPU cache','CD'],2,'CPU cache is fast memory close to processor execution units.'),
(29,'Memory','What does RAM stand for?',ARRAY['Random Access Memory','Read Access Memory','Read Available Memory','Real Access Memory'],0,'RAM stands for Random Access Memory.'),
(30,'Memory','Where is modern BIOS/UEFI firmware commonly stored?',ARRAY['Volatile RAM only','Non-volatile flash memory','Printer','CPU cache only'],1,'Modern firmware is commonly stored in rewritable non-volatile flash.'),
(31,'Devices','Which device is used primarily to enter typed text?',ARRAY['Monitor','Printer','Keyboard','Speaker'],2,'A keyboard is an input device.'),
(32,'Devices','Which device produces enlarged visual output?',ARRAY['Mouse','Scanner','Keyboard','Projector'],3,'A projector displays visual information on a larger surface.'),
(33,'Devices','Which device is specifically designed for directional control in many games?',ARRAY['Printer','Monitor','Joystick','Speaker'],2,'A joystick is a directional input controller.'),
(34,'Devices','What does optical character recognition (OCR) do?',ARRAY['Print text','Play sound','Recognize text in images','Capture sound'],2,'OCR converts images of text into searchable or editable text.'),
(35,'Devices','Which device produces a physical hard copy?',ARRAY['Monitor','Printer','Speaker','Scanner'],1,'Printers produce physical copies on paper or other media.'),
(36,'Devices','Where has MICR traditionally been used to read cheque characters?',ARRAY['Music studios','Banks','Classroom projectors','Game controllers'],1,'Magnetic ink character recognition has been used to process bank cheques.'),
(37,'Devices','What was a light pen used for on compatible displays?',ARRAY['Typing documents','Pointing or drawing on the screen','Printing','Playing sound'],1,'A light pen is a historical input device for pointing on compatible screens.'),
(38,'Devices','Which device can both transmit and receive communication data?',ARRAY['Modem','Basic printer','Keyboard','Mouse'],0,'A modem exchanges information in both directions.'),
(39,'Devices','What is the main function of a document scanner?',ARRAY['Display images','Print documents','Convert physical documents to digital images','Store programs permanently'],2,'A scanner digitizes physical documents.'),
(40,'Devices','Which device records sound as input?',ARRAY['Microphone','Speaker','Printer','Projector'],0,'A microphone captures sound as an input signal.'),
(41,'Classification','Which category is designed for very large scientific computations?',ARRAY['Mainframe','Supercomputer','Microcomputer','Notebook'],1,'Supercomputers are designed for high-performance computational workloads.'),
(42,'Memory','Which memory normally loses its contents when power is removed?',ARRAY['ROM','Ordinary RAM','Flash','HDD'],1,'Ordinary system RAM is volatile.'),
(43,'Generations','Which development helped operating systems and application software become increasingly capable in the integrated-circuit era?',ARRAY['Manual abacus','Mechanical calculator','Third-generation computer systems','Only fifth-generation AI'],2,'The third-generation era saw advances in system software; operating systems existed before it.'),
(44,'Memory','What does EPROM stand for?',ARRAY['Erasable Programmable Read-Only Memory','Electronic Program Read Memory','Enhanced Program Memory','External Primary Read Memory'],0,'EPROM can be erased using ultraviolet light and programmed again.'),
(45,'Memory','Which is secondary storage?',ARRAY['CPU register','RAM','Hard disk','CPU cache'],2,'Hard disks retain data as persistent secondary storage.'),
(46,'Generations','Which emerging field is mentioned alongside AI in the fifth-generation teaching category?',ARRAY['Mechanical gear design','Vacuum tube construction','Quantum computing','Magnetic ink printing'],2,'The reference includes quantum computing as an emerging direction, not a universal fifth-generation feature.'),
(47,'Architecture','Which CPU unit carries out logical comparisons and arithmetic?',ARRAY['Control Unit','ALU','RAM','ROM'],1,'The ALU performs arithmetic and logic.'),
(48,'Devices','Which device is used for pointing and clicking?',ARRAY['Printer','Mouse','Monitor','Scanner'],1,'A mouse controls pointer movement and selection.'),
(49,'Memory','Which memory type can be electrically erased and reprogrammed?',ARRAY['EEPROM','Mask ROM','CD-ROM','Volatile RAM only'],0,'EEPROM means Electrically Erasable Programmable Read-Only Memory.'),
(50,'History','Which pioneering general-purpose electronic computer was publicly unveiled in 1946?',ARRAY['ENIAC','IBM 1401','Intel 4004','Pascaline'],0,'ENIAC was publicly unveiled in 1946.')
) AS v(position,topic,question,options,correct_index,explanation)
JOIN public.training_modules m ON m.category='Digital Skills' AND m.title='Computer Fundamentals';
DO $$ BEGIN
 IF (SELECT count(*) FROM public.training_practice_questions)<>50 THEN RAISE EXCEPTION 'Expected 50 practice questions'; END IF;
 IF (SELECT count(*) FROM public.training_lessons l JOIN public.training_modules m ON m.id=l.module_id WHERE m.title='Computer Fundamentals' AND m.category='Digital Skills' AND l.lesson_body LIKE '%Computer Basics with MCQS.pdf%')<>2 THEN RAISE EXCEPTION 'Source material not integrated'; END IF;
END $$;
-- braf_enrolled_learning_access
CREATE TABLE public.training_enrollments (
 user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 category text NOT NULL REFERENCES public.program_settings(category) ON DELETE RESTRICT,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','revoked')),
 requested_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,category)
);
ALTER TABLE public.training_enrollments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_enrollments FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.training_enrollments TO authenticated;
GRANT INSERT(category) ON public.training_enrollments TO authenticated;
GRANT UPDATE(status) ON public.training_enrollments TO authenticated;
CREATE POLICY "Members see own enrollment" ON public.training_enrollments FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
CREATE POLICY "Admins see enrollments" ON public.training_enrollments FOR SELECT TO authenticated USING((SELECT braf_private.is_admin()));
CREATE POLICY "Approved members request enrollment" ON public.training_enrollments FOR INSERT TO authenticated WITH CHECK(user_id=(SELECT auth.uid()) AND category='Digital Skills' AND status='pending' AND NOT (SELECT braf_private.is_admin()) AND EXISTS(SELECT 1 FROM public.profiles p WHERE p.user_id=(SELECT auth.uid()) AND p.status='approved'));
CREATE POLICY "Admins decide enrollment" ON public.training_enrollments FOR UPDATE TO authenticated USING((SELECT braf_private.is_admin())) WITH CHECK((SELECT braf_private.is_admin()) AND status IN ('approved','rejected','revoked'));
CREATE TRIGGER training_enrollment_updated BEFORE UPDATE ON public.training_enrollments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TABLE public.training_module_catalog (
 id uuid PRIMARY KEY REFERENCES public.training_modules(id) ON DELETE CASCADE,
 category text NOT NULL,
 position integer NOT NULL,
 title text NOT NULL,
 sessions integer NOT NULL,
 outcomes text NOT NULL
);
ALTER TABLE public.training_module_catalog ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_module_catalog FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.training_module_catalog TO anon,authenticated;
CREATE POLICY "Public curriculum summary" ON public.training_module_catalog FOR SELECT TO anon,authenticated USING(true);
INSERT INTO public.training_module_catalog(id,category,position,title,sessions,outcomes)
SELECT id,category,position,title,sessions,outcomes FROM public.training_modules WHERE status='published';
CREATE FUNCTION braf_private.sync_training_module_catalog() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.status='published' THEN
  INSERT INTO public.training_module_catalog(id,category,position,title,sessions,outcomes)
  VALUES(NEW.id,NEW.category,NEW.position,NEW.title,NEW.sessions,NEW.outcomes)
  ON CONFLICT(id) DO UPDATE SET category=excluded.category,position=excluded.position,title=excluded.title,sessions=excluded.sessions,outcomes=excluded.outcomes;
 ELSE
  DELETE FROM public.training_module_catalog WHERE id=NEW.id;
 END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION braf_private.sync_training_module_catalog() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER sync_training_module_catalog AFTER INSERT OR UPDATE ON public.training_modules FOR EACH ROW EXECUTE FUNCTION braf_private.sync_training_module_catalog();
CREATE INDEX training_enrollments_category_status_idx ON public.training_enrollments(category,status,requested_at);
DROP POLICY "Published modules visible" ON public.training_modules;
REVOKE SELECT ON public.training_modules FROM anon;
CREATE POLICY "Enrolled members read published modules" ON public.training_modules FOR SELECT TO authenticated USING(status='published' AND EXISTS(SELECT 1 FROM public.training_enrollments e JOIN public.profiles p ON p.user_id=e.user_id WHERE e.user_id=(SELECT auth.uid()) AND e.category=training_modules.category AND e.status='approved' AND p.status='approved'));
DROP POLICY "Read published lessons" ON public.training_lessons;
REVOKE SELECT ON public.training_lessons FROM anon;
CREATE POLICY "Enrolled members read published lessons" ON public.training_lessons FOR SELECT TO authenticated USING(status='published' AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=training_lessons.module_id AND m.status='published'));
DROP POLICY "Public published practice questions" ON public.training_practice_questions;
REVOKE SELECT ON public.training_practice_questions FROM anon;
CREATE POLICY "Enrolled members read practice questions" ON public.training_practice_questions FOR SELECT TO authenticated USING(status='published' AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=training_practice_questions.module_id AND m.status='published'));
DROP POLICY "Approved members submit training assignments" ON public.training_submissions;
CREATE POLICY "Enrolled members submit training assignments" ON public.training_submissions FOR INSERT TO authenticated WITH CHECK(user_id=(SELECT auth.uid()) AND status='submitted' AND NOT (SELECT braf_private.is_admin()) AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=training_submissions.module_id AND m.category='Digital Skills' AND m.status='published'));
DROP POLICY "Members read own training submissions" ON public.training_submissions;
CREATE POLICY "Enrolled members read own submissions" ON public.training_submissions FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.training_enrollments e JOIN public.profiles p ON p.user_id=e.user_id WHERE e.user_id=(SELECT auth.uid()) AND e.category='Digital Skills' AND e.status='approved' AND p.status='approved'));

-- braf_persistent_study_and_graded_completion
CREATE TABLE public.training_topic_progress (
 user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 module_id uuid NOT NULL REFERENCES public.training_modules(id) ON DELETE RESTRICT,
 topic_key text NOT NULL CHECK(length(topic_key) BETWEEN 1 AND 160),
 completed_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,module_id,topic_key)
);
CREATE TABLE public.training_study_positions (
 user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 module_id uuid NOT NULL REFERENCES public.training_modules(id) ON DELETE RESTRICT,
 topic_key text NOT NULL CHECK(length(topic_key) BETWEEN 1 AND 160),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,module_id)
);
ALTER TABLE public.training_topic_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_study_positions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_topic_progress,public.training_study_positions FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.training_topic_progress,public.training_study_positions TO authenticated;
GRANT INSERT(user_id,module_id,topic_key) ON public.training_topic_progress TO authenticated;
GRANT INSERT(user_id,module_id,topic_key) ON public.training_study_positions TO authenticated;
GRANT UPDATE(topic_key) ON public.training_study_positions TO authenticated;
CREATE POLICY "Members read own topic progress" ON public.training_topic_progress FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.status='published'));
CREATE POLICY "Members record own study activity" ON public.training_topic_progress FOR INSERT TO authenticated WITH CHECK(user_id=(SELECT auth.uid()) AND NOT (SELECT braf_private.is_admin()) AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.status='published'));
CREATE POLICY "Members read own study position" ON public.training_study_positions FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.status='published'));
CREATE POLICY "Members create own study position" ON public.training_study_positions FOR INSERT TO authenticated WITH CHECK(user_id=(SELECT auth.uid()) AND NOT (SELECT braf_private.is_admin()) AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.status='published'));
CREATE POLICY "Members update own study position" ON public.training_study_positions FOR UPDATE TO authenticated USING(user_id=(SELECT auth.uid()) AND NOT (SELECT braf_private.is_admin()) AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.status='published')) WITH CHECK(user_id=(SELECT auth.uid()) AND NOT (SELECT braf_private.is_admin()) AND EXISTS(SELECT 1 FROM public.training_modules m WHERE m.id=module_id AND m.status='published'));
CREATE TRIGGER training_study_position_updated BEFORE UPDATE ON public.training_study_positions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
ALTER TABLE public.training_submissions ADD COLUMN score integer CHECK(score BETWEEN 0 AND 100);
ALTER TABLE public.training_submissions ADD CONSTRAINT training_submission_grade CHECK(
 (status='submitted' AND score IS NULL)
 OR (status='approved' AND score IS NOT NULL AND score>=70)
 OR (status='revision_requested' AND score IS NOT NULL)
);
GRANT UPDATE(score) ON public.training_submissions TO authenticated;
CREATE TABLE public.training_certificates (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 category text NOT NULL REFERENCES public.program_settings(category) ON DELETE RESTRICT,
 recipient_name text NOT NULL,
 program_name text NOT NULL,
 module_count integer NOT NULL CHECK(module_count>0),
 average_score numeric(5,2) NOT NULL CHECK(average_score BETWEEN 70 AND 100),
 issued_at timestamptz NOT NULL DEFAULT now(),
 issued_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 revoked_at timestamptz,
 UNIQUE(user_id,category)
);
ALTER TABLE public.training_certificates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_certificates FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.training_certificates TO authenticated;
GRANT INSERT(user_id,category) ON public.training_certificates TO authenticated;
GRANT UPDATE(revoked_at) ON public.training_certificates TO authenticated;
CREATE POLICY "Members read own certificates" ON public.training_certificates FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
CREATE POLICY "Admins read certificates" ON public.training_certificates FOR SELECT TO authenticated USING((SELECT braf_private.is_admin()));
CREATE POLICY "Admins issue certificates" ON public.training_certificates FOR INSERT TO authenticated WITH CHECK((SELECT braf_private.is_admin()) AND issued_by=(SELECT auth.uid()) AND revoked_at IS NULL);
CREATE POLICY "Admins revoke certificates" ON public.training_certificates FOR UPDATE TO authenticated USING((SELECT braf_private.is_admin()) AND revoked_at IS NULL) WITH CHECK((SELECT braf_private.is_admin()) AND revoked_at IS NOT NULL);
CREATE FUNCTION braf_private.prepare_training_certificate() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE total integer; passed integer; average numeric; learner text; program text;
BEGIN
 IF NOT braf_private.is_admin() OR auth.uid() IS NULL OR NEW.category<>'Digital Skills' THEN RAISE EXCEPTION 'Certificate issuance is restricted' USING ERRCODE='42501'; END IF;
 SELECT p.full_name INTO learner FROM public.profiles p JOIN public.training_enrollments e ON e.user_id=p.user_id WHERE p.user_id=NEW.user_id AND p.status='approved' AND e.category=NEW.category AND e.status='approved';
 IF learner IS NULL OR length(btrim(learner))=0 THEN RAISE EXCEPTION 'Learner must have active approved enrollment'; END IF;
 SELECT name INTO program FROM public.program_settings WHERE category=NEW.category;
 SELECT count(*) INTO total FROM public.training_modules WHERE category=NEW.category AND status='published';
 SELECT count(*),avg(s.score) INTO passed,average FROM public.training_submissions s JOIN public.training_modules m ON m.id=s.module_id WHERE s.user_id=NEW.user_id AND s.status='approved' AND s.score>=70 AND m.category=NEW.category AND m.status='published';
 IF total=0 OR passed<>total OR average IS NULL THEN RAISE EXCEPTION 'All published module assignments must be approved with passing grades'; END IF;
 NEW.recipient_name:=learner;NEW.program_name:=program;NEW.module_count:=total;NEW.average_score:=round(average,2);NEW.issued_by:=auth.uid();NEW.issued_at:=now();NEW.revoked_at:=NULL;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION braf_private.prepare_training_certificate() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER prepare_training_certificate BEFORE INSERT ON public.training_certificates FOR EACH ROW EXECUTE FUNCTION braf_private.prepare_training_certificate();
CREATE FUNCTION braf_private.stamp_certificate_revocation() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NOT braf_private.is_admin() OR OLD.revoked_at IS NOT NULL OR NEW.revoked_at IS NULL THEN RAISE EXCEPTION 'Invalid certificate revocation' USING ERRCODE='42501'; END IF;
 NEW.revoked_at:=now(); RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION braf_private.stamp_certificate_revocation() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER stamp_certificate_revocation BEFORE UPDATE ON public.training_certificates FOR EACH ROW EXECUTE FUNCTION braf_private.stamp_certificate_revocation();

-- braf_program_enrollment_fees
ALTER TABLE public.program_settings ADD COLUMN fee_rwf integer NOT NULL DEFAULT 0 CHECK(fee_rwf BETWEEN 0 AND 100000000), ADD COLUMN payment_instructions text CHECK(payment_instructions IS NULL OR length(btrim(payment_instructions)) BETWEEN 1 AND 2000);
ALTER TABLE public.program_settings ADD CONSTRAINT program_payment_terms CHECK((fee_rwf=0 AND payment_instructions IS NULL) OR (fee_rwf>0 AND payment_instructions IS NOT NULL));
GRANT SELECT(fee_rwf,payment_instructions) ON public.program_settings TO anon,authenticated;
GRANT UPDATE(fee_rwf,payment_instructions) ON public.program_settings TO authenticated;
UPDATE public.program_settings SET description='Learn essential computer, office, internet and digital business skills through practical training.' WHERE category='Digital Skills' AND description='Develop everyday computer skills, office productivity, online collaboration, responsible AI use, digital marketing, cybersecurity and freelancing through practical assignments. Website Development and STEM are separate specialized programs.';
ALTER TABLE public.training_enrollments ADD COLUMN fee_rwf integer NOT NULL DEFAULT 0 CHECK(fee_rwf BETWEEN 0 AND 100000000), ADD COLUMN payment_instructions text, ADD COLUMN payment_reference text CHECK(payment_reference IS NULL OR length(btrim(payment_reference)) BETWEEN 1 AND 150), ADD COLUMN payment_verified_at timestamptz, ADD COLUMN payment_verified_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.training_enrollments ADD CONSTRAINT enrollment_payment_integrity CHECK(
 (fee_rwf=0 AND payment_reference IS NULL AND payment_verified_at IS NULL)
 OR (fee_rwf>0 AND ((payment_reference IS NULL AND payment_verified_at IS NULL AND status<>'approved') OR (payment_reference IS NOT NULL AND payment_verified_at IS NOT NULL)))
);
CREATE UNIQUE INDEX training_payment_reference_unique ON public.training_enrollments(lower(btrim(payment_reference))) WHERE payment_reference IS NOT NULL;
GRANT UPDATE(payment_reference) ON public.training_enrollments TO authenticated;
CREATE FUNCTION braf_private.apply_enrollment_fee() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 SELECT p.fee_rwf,p.payment_instructions INTO NEW.fee_rwf,NEW.payment_instructions FROM public.program_settings p WHERE p.category=NEW.category;
 IF NOT FOUND THEN RAISE EXCEPTION 'Program unavailable'; END IF;
 NEW.payment_reference:=NULL;NEW.payment_verified_at:=NULL;NEW.payment_verified_by:=NULL;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION braf_private.apply_enrollment_fee() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER apply_enrollment_fee BEFORE INSERT ON public.training_enrollments FOR EACH ROW EXECUTE FUNCTION braf_private.apply_enrollment_fee();
CREATE FUNCTION braf_private.verify_enrollment_payment() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF NEW.payment_reference IS DISTINCT FROM OLD.payment_reference THEN
  IF NOT braf_private.is_admin() OR auth.uid() IS NULL OR OLD.fee_rwf<=0 OR OLD.payment_verified_at IS NOT NULL OR NEW.status<>'approved' OR NEW.payment_reference IS NULL OR length(btrim(NEW.payment_reference))=0 THEN RAISE EXCEPTION 'Invalid payment confirmation' USING ERRCODE='42501'; END IF;
  NEW.payment_reference:=btrim(NEW.payment_reference);NEW.payment_verified_at:=now();NEW.payment_verified_by:=auth.uid();
 END IF;
 IF NEW.status='approved' AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id=NEW.user_id AND p.status='approved') THEN RAISE EXCEPTION 'Member account must be approved'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION braf_private.verify_enrollment_payment() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER verify_enrollment_payment BEFORE UPDATE ON public.training_enrollments FOR EACH ROW EXECUTE FUNCTION braf_private.verify_enrollment_payment();
