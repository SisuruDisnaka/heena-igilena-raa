// @ts-nocheck
/* eslint-disable */
/* Ported verbatim from the approved artifact so timings and behaviour stay identical.
   Browser-only: called from <LegacyEffects/> inside useEffect (see lib/legacy/mount.ts). */
const $ = (s: string) => document.querySelector(s) as any;

export function initIntro(): void {
  if (!document.body.classList.contains('intro')) return; // inline script in layout.tsx only adds .intro for first visits without reduced motion
  const done = () => { document.body.classList.remove('intro'); try { sessionStorage.setItem('hir26', '1'); } catch (e) {} };
  const t = setTimeout(done, 8200);
  $('#skip').onclick = () => { clearTimeout(t); done(); };
}
