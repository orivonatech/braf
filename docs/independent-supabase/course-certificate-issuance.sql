CREATE OR REPLACE FUNCTION braf_private.prepare_training_certificate()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
DECLARE total integer; passed integer; average numeric; learner text; program text;
BEGIN
 IF auth.uid() IS NULL OR (NOT braf_private.is_admin() AND NEW.user_id IS DISTINCT FROM auth.uid()) THEN RAISE EXCEPTION 'Certificate issuance is restricted' USING ERRCODE='42501'; END IF;
 SELECT p.full_name INTO learner FROM public.profiles p JOIN public.training_enrollments e ON e.user_id=p.user_id WHERE p.user_id=NEW.user_id AND (p.status='approved' OR (p.status='pending' AND e.fee_rwf=0)) AND e.category=NEW.category AND e.status='approved';
 IF learner IS NULL OR length(btrim(learner))=0 THEN RAISE EXCEPTION 'Learner must have active approved enrollment'; END IF;
 SELECT name INTO program FROM public.program_settings WHERE category=NEW.category;
 SELECT count(*) INTO total FROM public.training_modules WHERE category=NEW.category AND status='published';
 SELECT count(*),avg(best.score) INTO passed,average FROM public.training_modules m JOIN LATERAL (SELECT s.score,s.status FROM public.training_submissions s WHERE s.module_id=m.id AND s.user_id=NEW.user_id ORDER BY s.submitted_at DESC,s.id DESC LIMIT 1) best ON true WHERE m.category=NEW.category AND m.status='published' AND best.score>=70 AND best.status='approved';
 IF total=0 OR (NEW.category='Website Development' AND total<5) OR (NEW.category='Digital Skills' AND total<10) OR passed<>total OR average IS NULL OR program IS NULL THEN RAISE EXCEPTION 'All published module assignments must be approved with passing grades'; END IF;
 NEW.recipient_name:=btrim(learner); NEW.program_name:=program; NEW.module_count:=total; NEW.average_score:=round(average,2); NEW.issued_by:=CASE WHEN braf_private.is_admin() THEN auth.uid() ELSE NULL END; NEW.issued_at:=now(); NEW.revoked_at:=NULL;
 RETURN NEW;
END $$;
DROP POLICY IF EXISTS "Members earn own certificates" ON public.training_certificates;
CREATE POLICY "Members earn own certificates" ON public.training_certificates FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()) AND issued_by IS NULL AND revoked_at IS NULL);
GRANT INSERT (user_id,category) ON public.training_certificates TO authenticated;
