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
