CREATE OR REPLACE FUNCTION public.verify_training_certificate(p_reference uuid,p_name text)
RETURNS TABLE(program_name text,issued_at timestamptz,valid boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
 SELECT c.program_name,c.issued_at,c.revoked_at IS NULL FROM public.training_certificates c
 WHERE c.id=p_reference AND length(btrim(p_name)) BETWEEN 1 AND 200
 AND lower(btrim(c.recipient_name))=lower(btrim(p_name));
$$;
REVOKE ALL ON FUNCTION public.verify_training_certificate(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_training_certificate(uuid,text) TO anon,authenticated;
