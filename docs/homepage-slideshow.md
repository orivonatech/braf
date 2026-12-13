# Homepage photographic editorial carousel

Four original BRAF photographs remain imported from src/assets. The hero uses an open 45:55 text/photo grid on desktop, stacked layout below 768px, and a consistent height reserved across all slide titles and descriptions. The administrator-managed introduction remains authoritative. Each slide has one relevant action. Innovation links to Projects, not the program directory.

Automatic progression is seven seconds. The named controls select any slide, previous/next wrap, and pause preserves the remaining interval. Rotation pauses while the document is hidden or the active content has focus. Reduced-motion preference starts paused and suppresses decorative animations. Data-saving and slow-connection detection suppresses speculative next-image prefetching. The previous image stays underneath the incoming image until it loads.

The visual treatment combines a light text surface, staged text entrance, original photographic reveal and subtle zoom, gold progress tracks and compact 44px controls. The header, footer, page order and database settings are unchanged.

Verification: unit tests for timing, controls, preserved introduction, image transition, pause and focus; browser tests for responsive geometry, stable height, original image loading, correct project link, reduced motion and narrow-screen overflow. Actual physical-device visual acceptance remains separate.
