# Persistent learning, grades and completion certificates

The proposed minimum passing mark is 70/100 for each administrator-reviewed practical assignment. Grade is recorded with the immutable review; participants cannot alter it. Practice questions remain ungraded and are not secure exams. An administrator may issue a certificate only when all currently published Digital Skills modules have approved passing grades, with active approved enrollment and profile. The database calculates the name, module count and grade snapshot, and issues a unique ID. A revoked certificate cannot be reissued automatically. Printable certificate is available only to its owner and administrators. No claim of external accreditation or public verification endpoint. Study topics are self-reported, separate from formal completion, and keyed to content revision; changes require review again. Notes, completion records and resume position are account-specific and stored in the database. New screen includes focus mode, previous/next, sidebar completion indicators. Existing 36 lessons and 50 practice questions are preserved. No enrolled learners or prior submissions existed during migration. Authenticated acceptance with separate member/admin accounts remains outstanding.

Additional migration braf_private_module_notes:
```sql
ALTER TABLE public.training_study_positions ADD COLUMN notes text NOT NULL DEFAULT '' CHECK(length(notes)<=10000);
GRANT INSERT(notes),UPDATE(notes) ON public.training_study_positions TO authenticated;
```
