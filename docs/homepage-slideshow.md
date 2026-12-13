# Homepage photographic editorial carousel

The four original BRAF photographs remain imported from src/assets. Desktop uses an open 45:55 text/photo grid; mobile stacks the panels below 768px. All slide text reserves a consistent height. Administrator-managed introduction content remains authoritative. The innovation slide links directly to Projects.

Automatic rotation is twelve seconds. The text enters gradually over 1.25 seconds per element, with staggered delays up to 0.78 seconds. The photographic crossfade and sliding reveal last 1.8 seconds, with a gentle twelve-second zoom. At the owner's request, the progress bars, topic navigation strip, boxed previous/pause/next controls and numeric slide counter have been removed. The remaining pause/play text action has also been removed at the owner's request. Rotation starts automatically without a manual toggle, pauses while the active slide link has focus or the document is hidden, and resumes the remaining interval. Reduced-motion preference disables rotation and decorative animations. Removing the manual pause mechanism leaves an accessibility limitation for continuous auto-updating content (WCAG 2.2.2); the reduced-motion and focus safeguards do not establish full conformance. Data-saving and slow-connection detection avoids speculative image prefetching.

The original photo reveal, gentle zoom, animated text and responsive layout are preserved. No change to the header, footer or database.

Verification covers clean layout, automatic progression, focus-based pause/resume, correct destinations, photo loading, reduced motion and narrow-screen geometry.
