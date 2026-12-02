'use client';

import { useEffect, useRef, useState } from 'react';
import { NAV } from '@/data/nav';

export function Navigation() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState(-1);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress.current) progress.current.style.transform = `scaleX(${y / max})`;
      let c = 0;
      NAV.forEach((n, i) => {
        const el = document.querySelector(n.href);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) c = i;
      });
      setActive(y > 40 ? c : -1);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('lock', open);
    return () => document.body.classList.remove('lock');
  }, [open]);

  return (
    <>
      <div id="prog" ref={progress} />
      <nav id="nav" className={solid ? 'solid' : undefined}>
        <div className="wrap">
          <a className="logo" href="#home" aria-label="Heena Igilena Raa 2026, home">
            <img src="/assets/logo.webp" width={58} height={44} alt="Heena Igilena Raa logo" />
          </a>
          <ul className="links" id="links">
            {NAV.map((n, i) => (
              <li key={n.href}><a href={n.href} className={i === active ? 'on' : undefined}>{n.label}</a></li>
            ))}
          </ul>
          <a className="btn pri navcta" href="#contact">Get Event Updates</a>
          <button id="burger" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="drawer" onClick={() => setOpen((o) => !o)}>
            <span /><span /><span />
          </button>
        </div>
      </nav>
      <div id="drawer" className={open ? 'open' : undefined} aria-hidden={!open} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}>
        {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        <a className="btn pri" href="#contact">Get Event Updates</a>
      </div>
    </>
  );
}
