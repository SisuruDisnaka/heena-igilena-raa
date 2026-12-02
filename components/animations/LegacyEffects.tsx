'use client';

import { useEffect } from 'react';
import type { GalleryItem } from '@/data/gallery';
import { mountLegacy } from '@/lib/legacy/mount';
import { initStars } from '@/lib/legacy/stars';
import { initSpotlights } from '@/lib/legacy/spotlights';
import { initLanterns } from '@/lib/legacy/lanterns';
import { initIntro } from '@/lib/legacy/intro';
import { initGallery } from '@/lib/legacy/gallery';
import { initReveal } from '@/lib/legacy/reveal';

/** Mounts the approved canvas/scroll effects: stars + constellations, spotlights, sky lanterns,
 *  intro, pinned gallery + lightbox and scroll reveals. Order matches the original artifact. */
export function LegacyEffects({ gallery }: { gallery: GalleryItem[] }) {
  useEffect(
    () => mountLegacy([initStars, initSpotlights, initLanterns, initIntro, () => initGallery(gallery), initReveal]),
    [gallery],
  );
  return null;
}
