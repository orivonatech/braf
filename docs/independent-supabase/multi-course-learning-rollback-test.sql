-- Run after authorization migration in an isolated rollback transaction; requires draft Website Development and zero fee.
BEGIN;
INSERT INTO auth.users(id,email,raw_user_meta_data) VALUES
('d75c8c70-cb17-4e70-a2f0-8d9c51d40001','web-rollback-a@example.invalid','{"full_name":"Rollback learner A","age":"20","location":"Kigali","education_level":"University"}'),
('d75c8c70-cb17-4e70-a2f0-8d9c51d40002','web-rollback-b@example.invalid','{"full_name":"Rollback learner B","age":"20","location":"Kigali","education_level":"University"}'),
('d75c8c70-cb17-4e70-a2f0-8d9c51d40003','web-rollback-admin@example.invalid','{"full_name":"Rollback admin","age":"25","location":"Kigali","education_level":"University"}');
INSERT INTO public.user_roles(user_id,role) VALUES('d75c8c70-cb17-4e70-a2f0-8d9c51d40003','admin') ON CONFLICT DO NOTHING;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','d75c8c70-cb17-4e70-a2f0-8d9c51d40001',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.training_modules WHERE category='Website Development') THEN RAISE EXCEPTION 'Draft module exposed'; END IF;
 BEGIN INSERT INTO public.training_enrollments(category) VALUES('Website Development'); RAISE EXCEPTION 'Draft enrollment unexpectedly permitted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
-- Publish only inside the test transaction. Nothing becomes visible to other sessions.
UPDATE public.training_lessons SET status='published' WHERE module_id IN(SELECT id FROM public.training_modules WHERE category='Website Development');
UPDATE public.training_practice_questions SET status='published' WHERE module_id IN(SELECT id FROM public.training_modules WHERE category='Website Development');
UPDATE public.training_modules SET status='published' WHERE category='Website Development';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','d75c8c70-cb17-4e70-a2f0-8d9c51d40001',true);
DO $$ DECLARE mid uuid; BEGIN
 IF EXISTS(SELECT 1 FROM public.training_modules WHERE category='Website Development') THEN RAISE EXCEPTION 'Unenrolled access'; END IF;
 INSERT INTO public.training_enrollments(category) VALUES('Website Development');
 IF NOT EXISTS(SELECT 1 FROM public.training_enrollments WHERE category='Website Development' AND status='approved' AND fee_rwf=0) THEN RAISE EXCEPTION 'Free enrollment failed'; END IF;
 IF (SELECT count(*) FROM public.training_modules WHERE category='Website Development')<>5 OR (SELECT count(*) FROM public.training_lessons)<>25 OR (SELECT count(*) FROM public.training_practice_questions)<>25 THEN RAISE EXCEPTION 'Course content isolation failed'; END IF;
 IF EXISTS(SELECT 1 FROM public.training_modules WHERE category='Digital Skills') THEN RAISE EXCEPTION 'Digital Skills exposed'; END IF;
 SELECT id INTO mid FROM public.training_modules WHERE category='Website Development' ORDER BY position LIMIT 1;
 INSERT INTO public.training_study_positions(module_id,topic_key,notes) VALUES(mid,'fixture','Rollback note');
 INSERT INTO public.training_topic_progress(module_id,topic_key) VALUES(mid,'fixture');
 INSERT INTO public.training_submissions(module_id,response) SELECT id,'Rollback-only sample work' FROM public.training_modules WHERE category='Website Development';
 IF (SELECT count(*) FROM public.training_submissions)<>5 THEN RAISE EXCEPTION 'Own submissions missing'; END IF;
 BEGIN INSERT INTO public.training_certificates(user_id,category) VALUES(auth.uid(),'Website Development'); RAISE EXCEPTION 'Learner issued certificate'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','d75c8c70-cb17-4e70-a2f0-8d9c51d40002',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.training_submissions) OR EXISTS(SELECT 1 FROM public.training_study_positions) OR EXISTS(SELECT 1 FROM public.training_topic_progress) THEN RAISE EXCEPTION 'Cross-account leak';END IF;
 INSERT INTO public.training_enrollments(category) VALUES('Digital Skills');
 IF (SELECT count(*) FROM public.training_modules WHERE category='Digital Skills')<>10 OR EXISTS(SELECT 1 FROM public.training_modules WHERE category='Website Development') THEN RAISE EXCEPTION 'Digital Skills regression';END IF;
 BEGIN INSERT INTO public.training_submissions(module_id,response) VALUES('97baf600-2026-4000-8000-000000000001','Unauthorized');RAISE EXCEPTION 'Cross-course submission accepted';EXCEPTION WHEN insufficient_privilege THEN NULL;END;
END $$;
SELECT set_config('request.jwt.claim.sub','d75c8c70-cb17-4e70-a2f0-8d9c51d40003',true);
DO $$ BEGIN
 BEGIN INSERT INTO public.training_certificates(user_id,category) VALUES('d75c8c70-cb17-4e70-a2f0-8d9c51d40001','Website Development');RAISE EXCEPTION 'Premature certificate';EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'All published module assignments must be approved with passing grades' THEN RAISE;END IF;END;
 UPDATE public.training_submissions SET status='approved',score=85 WHERE user_id='d75c8c70-cb17-4e70-a2f0-8d9c51d40001';
 INSERT INTO public.training_certificates(user_id,category) VALUES('d75c8c70-cb17-4e70-a2f0-8d9c51d40001','Website Development');
 IF NOT EXISTS(SELECT 1 FROM public.training_certificates WHERE user_id='d75c8c70-cb17-4e70-a2f0-8d9c51d40001' AND category='Website Development' AND module_count=5 AND average_score=85) THEN RAISE EXCEPTION 'Certificate calculation failed';END IF;
 UPDATE public.training_enrollments SET status='revoked' WHERE user_id='d75c8c70-cb17-4e70-a2f0-8d9c51d40001' AND category='Website Development';
END $$;
SELECT set_config('request.jwt.claim.sub','d75c8c70-cb17-4e70-a2f0-8d9c51d40001',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.training_modules) OR EXISTS(SELECT 1 FROM public.training_lessons) OR EXISTS(SELECT 1 FROM public.training_submissions) OR EXISTS(SELECT 1 FROM public.training_study_positions) OR EXISTS(SELECT 1 FROM public.training_topic_progress) THEN RAISE EXCEPTION 'Revocation failed';END IF;
END $$;
RESET ROLE;
ROLLBACK;
