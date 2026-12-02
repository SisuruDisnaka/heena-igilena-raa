export function Lightbox() {
  return (
      <div id="lb" role="dialog" aria-modal="true" aria-label="Photo viewer"><div><img alt="" /><p></p></div>
        <button id="lbx" style={{ top: '1rem', right: '1rem' }} aria-label="Close">×</button><button id="lbp" style={{ left: '.5rem', top: '50%' }} aria-label="Previous photo">‹</button><button id="lbn" style={{ right: '.5rem', top: '50%' }} aria-label="Next photo">›</button></div>
  );
}
