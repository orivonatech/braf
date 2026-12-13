# Homepage photographic editorial carousel

The four original BRAF photographs remain imported from src/assets. Desktop uses an open 45:55 text/photo grid; mobile stacks the panels below 768px. All slide text reserves a consistent height. Administrator-managed introduction content remains authoritative. The innovation slide links directly to Projects.

Automatic rotation is twelve seconds. The text enters gradually over 1.25 seconds per element, with staggered delays up to 0.78 seconds. The photographic crossfade and sliding reveal last 1.8 seconds, with a gentle twelve-second zoom. At the owner's request, the progress bars, topic navigation strip, boxed previous/pause/next controls and numeric slide counter have been removed. One unboxed text-only pause/play action remains for accessibility: on pointer devices it appears on hover or keyboard focus, and on touch devices it remains available. Pause preserves the remaining interval. Rotation pauses when the active slide link has focus or the document is hidden. Reduced-motion preference starts paused and suppresses decorative animations. Data-saving and slow-connection detection avoids speculative image prefetching.

The original photo reveal, gentle zoom, animated text and responsive layout are preserved. No change to the header, footer or database.

Verification covers clean layout, automatic progression, pause/resume, correct destinations, photo loading, reduced motion and narrow-screen geometry.
