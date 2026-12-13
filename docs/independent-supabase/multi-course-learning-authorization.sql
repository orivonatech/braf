-- Allow only the two supported courses. Website Development remains closed until its initial five modules are published.
ALTER POLICY "Approved members request enrollment" ON public.training_enrollments
WITH CHECK (
 user_id=(SELECT auth.uid()) AND NOT (SELECT braf_private.is_admin())
 AND (category='Digital Skills' OR (category='Website Development' AND
   (SELECT count(*) FROM public.training_module_catalog c WHERE c.category='Website Development')>=5))
 AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id=(SELECT auth.uid())
 AND ((training_enrollments.fee_rwf=0 AND training_enrollments.status='approved' AND p.status IN ('pending','approved'))
 OR (training_enrollments.fee_rwf>0 AND training_enrollments.status='pending' AND p.status='approved')))
);
-- Reading the published module is already protected by category-specific enrollment RLS.
ALTER POLICY "Enrolled members read own submissions" ON public.training_submissions
USING (user_id=(SELECT auth.uid()) AND EXISTS (
 SELECT 1 FROM public.training_modules m WHERE m.id=training_submissions.module_id
 AND m.category IN ('Digital Skills','Website Development') AND m.status='published'
));
ALTER POLICY "Enrolled members submit training assignments" ON public.training_submissions
WITH CHECK (user_id=(SELECT auth.uid()) AND status='submitted' AND NOT (SELECT braf_private.is_admin())
 AND EXISTS (SELECT 1 FROM public.training_modules m WHERE m.id=training_submissions.module_id
 AND m.category IN ('Digital Skills','Website Development') AND m.status='published'));
CREATE OR REPLACE FUNCTION braf_private.prepare_training_certificate()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
DECLARE total integer; passed integer; average numeric; learner text; program text;
BEGIN
 IF NOT braf_private.is_admin() OR auth.uid() IS NULL OR NEW.category NOT IN ('Digital Skills','Website Development') THEN RAISE EXCEPTION 'Certificate issuance is restricted' USING ERRCODE='42501'; END IF;
 SELECT p.full_name INTO learner FROM public.profiles p JOIN public.training_enrollments e ON e.user_id=p.user_id WHERE p.user_id=NEW.user_id AND (p.status='approved' OR (p.status='pending' AND e.fee_rwf=0)) AND e.category=NEW.category AND e.status='approved';
 IF learner IS NULL OR length(btrim(learner))=0 THEN RAISE EXCEPTION 'Learner must have active approved enrollment'; END IF;
 SELECT name INTO program FROM public.program_settings WHERE category=NEW.category;
 SELECT count(*) INTO total FROM public.training_modules WHERE category=NEW.category AND status='published';
 SELECT count(*),avg(s.score) INTO passed,average FROM public.training_submissions s JOIN public.training_modules m ON m.id=s.module_id WHERE s.user_id=NEW.user_id AND s.status='approved' AND s.score>=70 AND m.category=NEW.category AND m.status='published';
 IF total=0 OR (NEW.category='Website Development' AND total<5) OR passed<>total OR average IS NULL THEN RAISE EXCEPTION 'All published module assignments must be approved with passing grades'; END IF;
 NEW.recipient_name:=learner;NEW.program_name:=program;NEW.module_count:=total;NEW.average_score:=round(average,2);NEW.issued_by:=auth.uid();NEW.issued_at:=now();NEW.revoked_at:=NULL;
 RETURN NEW;
END $$;
