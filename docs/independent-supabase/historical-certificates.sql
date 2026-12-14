CREATE TABLE public.historical_certificates (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 recipient_name text NOT NULL CHECK(length(btrim(recipient_name)) BETWEEN 1 AND 200),
 program_name text NOT NULL CHECK(length(btrim(program_name)) BETWEEN 1 AND 200),
 original_issue_date date,
 issued_at timestamptz,
 revoked_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 created_by uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
 CHECK(issued_at IS NULL OR original_issue_date IS NOT NULL),
 CHECK(revoked_at IS NULL OR issued_at IS NOT NULL)
);
CREATE UNIQUE INDEX historical_certificate_identity ON public.historical_certificates(lower(btrim(recipient_name)),lower(btrim(program_name)),coalesce(original_issue_date,'infinity'::date));
ALTER TABLE public.historical_certificates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.historical_certificates FROM anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.historical_certificates TO authenticated;
CREATE POLICY historical_admin_read ON public.historical_certificates FOR SELECT TO authenticated USING ((select braf_private.is_admin()));
CREATE POLICY historical_admin_insert ON public.historical_certificates FOR INSERT TO authenticated WITH CHECK ((select braf_private.is_admin()) AND created_by=(select auth.uid()) AND issued_at IS NULL AND revoked_at IS NULL);
CREATE POLICY historical_admin_update ON public.historical_certificates FOR UPDATE TO authenticated USING ((select braf_private.is_admin()) AND revoked_at IS NULL) WITH CHECK ((select braf_private.is_admin()));
CREATE FUNCTION braf_private.guard_historical_certificate() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.original_issue_date > current_date THEN RAISE EXCEPTION 'Issue date cannot be in the future'; END IF;
 IF TG_OP='UPDATE' THEN
  NEW.id:=OLD.id; NEW.created_at:=OLD.created_at; NEW.created_by:=OLD.created_by;
  IF OLD.issued_at IS NOT NULL THEN
   IF NEW.recipient_name IS DISTINCT FROM OLD.recipient_name OR NEW.program_name IS DISTINCT FROM OLD.program_name OR NEW.original_issue_date IS DISTINCT FROM OLD.original_issue_date OR NEW.revoked_at IS NULL THEN RAISE EXCEPTION 'Issued certificate is immutable'; END IF;
   NEW.issued_at:=OLD.issued_at; NEW.revoked_at:=now();
  ELSIF NEW.issued_at IS NOT NULL THEN
   NEW.issued_at:=now(); NEW.revoked_at:=NULL;
  END IF;
 END IF;
 NEW.recipient_name:=btrim(NEW.recipient_name); NEW.program_name:=btrim(NEW.program_name);
 RETURN NEW;
END $$;
CREATE TRIGGER guard_historical_certificate BEFORE INSERT OR UPDATE ON public.historical_certificates FOR EACH ROW EXECUTE FUNCTION braf_private.guard_historical_certificate();
CREATE OR REPLACE FUNCTION public.verify_training_certificate(p_reference uuid,p_name text)
RETURNS TABLE(program_name text,issued_at timestamptz,valid boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
 SELECT c.program_name,c.issued_at,c.revoked_at IS NULL FROM public.training_certificates c WHERE c.id=p_reference AND length(btrim(p_name)) BETWEEN 1 AND 200 AND lower(btrim(c.recipient_name))=lower(btrim(p_name))
 UNION ALL
 SELECT h.program_name,h.original_issue_date::timestamp AT TIME ZONE 'Africa/Kigali',h.revoked_at IS NULL FROM public.historical_certificates h WHERE h.id=p_reference AND h.issued_at IS NOT NULL AND length(btrim(p_name)) BETWEEN 1 AND 200 AND lower(btrim(h.recipient_name))=lower(btrim(p_name));
$$;
REVOKE ALL ON FUNCTION public.verify_training_certificate(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_training_certificate(uuid,text) TO anon,authenticated;
