# Website Development release acceptance

The live database currently limits learner enrollment insertion, training submission insertion and certificate issuance to Digital Skills. Some policies already use the module category; they must be tested, not assumed to work for another program.

Before publishing:
- Verify program fee and enrollment eligibility; free enrollments activate for pending/approved profiles, paid enrollments require approved profile and payment verification.
- Add explicit Website Development eligibility to the enrollment policy, without allowing other unpublished programs. Match submission read/write authorization to the actual module category and active enrollment. Inspect all lesson, question, progress and note policies; test rejected users, revocation, cross-course and cross-account isolation.
- Parameterize enrollment routes and authentication return destinations; keep legacy Digital Skills URLs working.
- Select the learner workspace by program; scope resume, progress, assessments and certificate display to that program. Admin enrollment, grading, certificate management and settings must support both programs.
- Extend certificate issuance by category with the existing complete passing-assignment and admin checks; test revocation and denial of premature issuance.
- Use rollback-only database fixtures before applying production migrations; no persistent fabricated accounts or submissions. Verify browser journeys and live authenticated acceptance.
- Keep Website Development modules, lessons and questions draft until these release gates and project checks pass. No production permissions are changed by the coding-lab update.
