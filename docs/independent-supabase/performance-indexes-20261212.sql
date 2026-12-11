-- Applied to Braftalents production on 2026-12-12. Additive only; no records changed.
begin;
set local lock_timeout='3s';
create index if not exists training_certificates_category_idx on public.training_certificates(category);
create index if not exists training_certificates_issued_by_idx on public.training_certificates(issued_by);
create index if not exists training_enrollments_payment_verified_by_idx on public.training_enrollments(payment_verified_by);
create index if not exists training_study_positions_module_idx on public.training_study_positions(module_id);
create index if not exists training_submissions_module_idx on public.training_submissions(module_id);
create index if not exists training_submissions_reviewed_by_idx on public.training_submissions(reviewed_by);
create index if not exists training_topic_progress_module_idx on public.training_topic_progress(module_id);
commit;
