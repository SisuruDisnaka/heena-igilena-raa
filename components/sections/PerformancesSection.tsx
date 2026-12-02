import { GUEST_ARTIST, PERFORMANCE_CARDS } from '@/data/performances';

export function PerformancesSection() {
  return (
      <section id="performances" className="alt"><div className="wrap">
        <h2 className="rv">The Rhythm of the Night</h2>
        <p className="lede rv">A cultural celebration and a platform for student performances and artistic expression, celebrating dreams, creativity, and hidden talents. An evening bringing the Computing community together.</p>
        <div className="grid g3" id="prog3">{PERFORMANCE_CARDS.map((p) => (
                <div className="card rv" key={p.title}><h3>{p.title}</h3><p>{p.text}</p></div>
              ))}</div>
        <article className="guest rv" aria-labelledby="gname">
          <div className="ph"><img className="gph" src="/assets/channuka.webp" width="500" height="456" alt="Channuka performing with an acoustic guitar" loading="lazy" decoding="async" /></div>
          <div className="tx"><p className="k" style={{ color: 'var(--lav)', margin: '0' }}>{GUEST_ARTIST.label}</p>
            <h3 id="gname">{GUEST_ARTIST.name}</h3>
            <p style={{ color: 'var(--mute)', margin: '0' }} id="gbio">{GUEST_ARTIST.bio}</p></div>
        </article>
      </div></section>
  );
}
