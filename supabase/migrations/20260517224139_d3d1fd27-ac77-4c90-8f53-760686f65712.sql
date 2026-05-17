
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
