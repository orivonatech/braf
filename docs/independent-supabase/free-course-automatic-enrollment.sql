-- Free enrollment is automatic; pending account status is not a free-course gate.
CREATE OR REPLACE FUNCTION braf_private.apply_enrollment_fee()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
 SELECT p.fee_rwf,p.payment_instructions INTO NEW.fee_rwf,NEW.payment_instructions FROM public.program_settings p WHERE p.category=NEW.category;
 IF NOT FOUND THEN RAISE EXCEPTION 'Program unavailable'; END IF;
 NEW.payment_reference:=NULL; NEW.payment_verified_at:=NULL; NEW.payment_verified_by:=NULL;
 NEW.status:=CASE WHEN NEW.fee_rwf=0 THEN 'approved' ELSE 'pending' END;
 RETURN NEW;
END $$;
ALTER POLICY "Approved members request enrollment" ON public.training_enrollments
WITH CHECK (user_id=(SELECT auth.uid()) AND category='Digital Skills' AND NOT (SELECT braf_private.is_admin())
 AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id=(SELECT auth.uid()) AND ((training_enrollments.fee_rwf=0 AND training_enrollments.status='approved' AND p.status IN ('pending','approved')) OR (training_enrollments.fee_rwf>0 AND training_enrollments.status='pending' AND p.status='approved'))));
ALTER POLICY "Enrolled members read published modules" ON public.training_modules
USING (status='published' AND EXISTS (SELECT 1 FROM public.training_enrollments e JOIN public.profiles p ON p.user_id=e.user_id WHERE e.user_id=(SELECT auth.uid()) AND e.category=training_modules.category AND e.status='approved' AND (p.status='approved' OR (p.status='pending' AND e.fee_rwf=0))));
ALTER POLICY "Enrolled members read own submissions" ON public.training_submissions
USING (user_id=(SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.training_enrollments e JOIN public.profiles p ON p.user_id=e.user_id WHERE e.user_id=(SELECT auth.uid()) AND e.category='Digital Skills' AND e.status='approved' AND (p.status='approved' OR (p.status='pending' AND e.fee_rwf=0))));
CREATE OR REPLACE FUNCTION braf_private.verify_enrollment_payment()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
 IF NEW.payment_reference IS DISTINCT FROM OLD.payment_reference THEN
  IF NOT braf_private.is_admin() OR auth.uid() IS NULL OR OLD.fee_rwf<=0 OR OLD.payment_verified_at IS NOT NULL OR NEW.status<>'approved' OR NEW.payment_reference IS NULL OR length(btrim(NEW.payment_reference))=0 THEN RAISE EXCEPTION 'Invalid payment confirmation' USING ERRCODE='42501'; END IF;
  NEW.payment_reference:=btrim(NEW.payment_reference); NEW.payment_verified_at:=now(); NEW.payment_verified_by:=auth.uid();
 END IF;
 IF NEW.status='approved' AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id=NEW.user_id AND (p.status='approved' OR (p.status='pending' AND NEW.fee_rwf=0))) THEN RAISE EXCEPTION 'Member account must be eligible'; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION braf_private.prepare_training_certificate()
RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
DECLARE total integer; passed integer; average numeric; learner text; program text;
BEGIN
 IF NOT braf_private.is_admin() OR auth.uid() IS NULL OR NEW.category<>'Digital Skills' THEN RAISE EXCEPTION 'Certificate issuance is restricted' USING ERRCODE='42501'; END IF;
 SELECT p.full_name INTO learner FROM public.profiles p JOIN public.training_enrollments e ON e.user_id=p.user_id WHERE p.user_id=NEW.user_id AND (p.status='approved' OR (p.status='pending' AND e.fee_rwf=0)) AND e.category=NEW.category AND e.status='approved';
 IF learner IS NULL OR length(btrim(learner))=0 THEN RAISE EXCEPTION 'Learner must have active approved enrollment'; END IF;
 SELECT name INTO program FROM public.program_settings WHERE category=NEW.category;
 SELECT count(*) INTO total FROM public.training_modules WHERE category=NEW.category AND status='published';
 SELECT count(*),avg(s.score) INTO passed,average FROM public.training_submissions s JOIN public.training_modules m ON m.id=s.module_id WHERE s.user_id=NEW.user_id AND s.status='approved' AND s.score>=70 AND m.category=NEW.category AND m.status='published';
 IF total=0 OR passed<>total OR average IS NULL THEN RAISE EXCEPTION 'All published module assignments must be approved with passing grades'; END IF;
 NEW.recipient_name:=learner;NEW.program_name:=program;NEW.module_count:=total;NEW.average_score:=round(average,2);NEW.issued_by:=auth.uid();NEW.issued_at:=now();NEW.revoked_at:=NULL;
 RETURN NEW;
END $$;
