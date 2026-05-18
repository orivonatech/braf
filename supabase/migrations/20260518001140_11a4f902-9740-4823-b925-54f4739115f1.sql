-- Tighten assessments INSERT policy to authenticated only, document immutability
DROP POLICY IF EXISTS "Users can create their own assessments" ON public.assessments;
CREATE POLICY "Users can create their own assessments"
ON public.assessments
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

COMMENT ON TABLE public.assessments IS 'Assessment records are immutable: restrictive UPDATE/DELETE policies (USING false) intentionally block all modifications. Scores are recomputed server-side by the compute_assessment_scores trigger on INSERT.';

-- Remove SVG from allowed MIME types on program-media bucket to prevent stored XSS
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'video/mp4','image/jpeg','image/png','image/gif',
  'image/webp','image/bmp','image/tiff','image/avif',
  'image/heic','image/heif'
]
WHERE id = 'program-media';