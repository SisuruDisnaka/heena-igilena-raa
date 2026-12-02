import type { CSSProperties } from 'react';
import { gallery } from '@/data/gallery';

/** Markup only. The pinned scroll-linked expansion lives in lib/legacy/gallery.ts (mounted by LegacyEffects). */
export function GallerySection() {
  return (
      <section id="gallery" className="alt"><div id="gx-run"><div id="gx-stick">
        <div className="wrap gx-head"><h2 className="rv">Our Memories</h2><p className="lede rv">A glimpse of our previous show.</p></div>
        <div id="gx-view"><div id="gal">{gallery.map((g, i) => (
                  <button type="button" key={g.src} data-i={i} style={{ '--r': (g.w / g.h).toFixed(4) } as CSSProperties} aria-label={`Open photo ${i + 1} of ${gallery.length}`}>
                    <img src={g.src} alt={g.alt} width={g.w} height={g.h} decoding="async" />
                  </button>
                ))}</div></div>
        <div id="gx-prog"><span id="gx-n"></span><i><b id="gx-bar"></b></i></div>
      </div></div></section>
  );
}
