import { event } from '@/data/event';

export function Footer() {
  return (
      <footer><div className="wrap">
        <img src="/assets/logo.webp" width="150" height="114" alt="Heena Igilena Raa logo" loading="lazy" />
        <p className="si" style={{ fontSize: '1.5rem', color: 'var(--gold)' }}>හීන ඉගිලෙන රෑ 2026</p>
        <p>HEENA IGILENA RAA 2026</p>
        <p>Students&apos; Union of Faculty of Computing, University of Sri Jayewardenepura, Sri Lanka</p>
        <p className="si" style={{ color: 'var(--pink)' }}>අපූර්ව හීන වල නොදුටු ඉසව් සොයා යන... <span style={{ color: 'var(--gold)' }}>හීන ඉගිලෙන රෑ</span></p>
        {event.social.length > 0 && (
              <p id="soc">
                {event.social.map((s) => (
                  <a key={s.url} href={s.url} rel="noopener" style={{ margin: '0 .6rem', display: 'inline-block', minHeight: 44, lineHeight: '44px' }}>{s.name}</a>
                ))}
              </p>
            )}
        <p>© 2026 Heena Igilena Raa. Same sky, same dreams, one night.</p>
      </div></footer>
  );
}
