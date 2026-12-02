'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { initFilmShatter } from '@/lib/film/shatter';

/** Web encodes of the official intro film (H.264/AAC, faststart). The 720p file is used on small or data-saving screens. */
const SOURCES = { hd: '/assets/video/hir-1080.mp4', sd: '/assets/video/hir-720.mp4' };
/** Start loading this far before the section reaches the viewport. */
const NEAR_MARGIN = '600px 0px';
/** Fraction of the player that must be visible before it plays, and below which it pauses. */
const PLAY_AT = 0.45;
const PAUSE_BELOW = 0.2;

type Status = 'idle' | 'loading' | 'playing' | 'paused' | 'blocked' | 'ended';

function PlayIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>;
}
function PauseIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z" /></svg>;
}
function ReplayIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" /></svg>;
}
function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z" />
      {muted
        ? <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="m16 9.5 5 5m0-5-5 5" />
        : <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M15.5 8.8a4.5 4.5 0 0 1 0 6.4M18.3 6a8.5 8.5 0 0 1 0 12" />}
    </svg>
  );
}

export function FilmSection() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progRef = useRef<HTMLSpanElement>(null);
  const userPaused = useRef(false); // a visitor's own pause wins over scroll-based resume
  const visible = useRef(false);
  const inView = useRef(false); // the player is at least PLAY_AT visible
  const gone = useRef(false); // the glass has fully shattered away: treat as scrolled out of the section
  const runRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const shardsRef = useRef<HTMLCanvasElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState(false); // first frame has played: hide the poster

  /** Attach the source once; the browser keeps what it has buffered when playback pauses and resumes. */
  const attach = useCallback(() => {
    const v = videoRef.current;
    if (!v || v.dataset.src) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const small = window.matchMedia('(max-width: 767px)').matches || Boolean(nav.connection?.saveData);
    v.dataset.src = small ? SOURCES.sd : SOURCES.hd;
    v.src = v.dataset.src;
    v.preload = 'metadata';
  }, []);

  const play = useCallback(async (fromUser = false) => {
    const v = videoRef.current;
    if (!v) return;
    attach();
    if (fromUser) userPaused.current = false;
    if (v.ended) v.currentTime = 0;
    setStatus((s) => (s === 'playing' ? s : 'loading'));
    try {
      await v.play();
    } catch {
      // Autoplay refused (or interrupted): offer a clear manual play button.
      if (!v.ended) setStatus('blocked');
    }
  }, [attach]);

  const pause = useCallback((fromUser = false) => {
    const v = videoRef.current;
    if (!v || v.paused) return;
    if (fromUser) userPaused.current = true;
    v.pause();
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    const v = videoRef.current;
    if (!frame || !v) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const near = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { attach(); near.disconnect(); }
    }, { rootMargin: NEAR_MARGIN });

    const seen = new IntersectionObserver((es) => {
      const r = es[es.length - 1].intersectionRatio;
      if (r >= PLAY_AT) {
        inView.current = true;
        if (gone.current) return;
        visible.current = true;
        if (reduced) { attach(); if (v.paused && !v.ended) setStatus('blocked'); return; }
        if (v.paused && !v.ended && !userPaused.current) void play();
      } else if (r < PAUSE_BELOW) {
        inView.current = false;
        visible.current = false;
        pause(); // keeps currentTime, so returning resumes where it left off
      }
    }, { threshold: [0, PAUSE_BELOW, PLAY_AT, 0.75] });

    near.observe(frame);
    seen.observe(frame);

    const onPlaying = () => { setStatus('playing'); setStarted(true); };
    const onPause = () => { if (!v.ended) setStatus('paused'); };
    const onWaiting = () => setStatus('loading');
    const onEnded = () => { setStatus('ended'); userPaused.current = false; };
    const onTime = () => {
      if (progRef.current && v.duration) progRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
    };
    const onVol = () => setMuted(v.muted);
    v.addEventListener('playing', onPlaying);
    v.addEventListener('pause', onPause);
    v.addEventListener('waiting', onWaiting);
    v.addEventListener('ended', onEnded);
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('volumechange', onVol);
    return () => {
      near.disconnect();
      seen.disconnect();
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('waiting', onWaiting);
      v.removeEventListener('ended', onEnded);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('volumechange', onVol);
    };
  }, [attach, play, pause]);

  /* Full-screen expansion + glass-shatter transition, scrubbed by scroll (lib/film/shatter.ts). Once the glass has
     shattered away it reports "gone", which pauses exactly like scrolling out of the section; reversing resumes. */
  useEffect(() => {
    const [section, run, stick, head, stage, frame, video, poster, bg, canvas, cue] = [
      frameRef.current?.closest('section') ?? null, runRef.current, stickRef.current, headRef.current, stageRef.current,
      frameRef.current, videoRef.current, posterRef.current, bgRef.current, shardsRef.current, cueRef.current,
    ];
    if (!section || !run || !stick || !head || !stage || !frame || !video || !poster || !bg || !canvas || !cue) return;
    return initFilmShatter({
      section, run, stick, head, stage, frame, video, poster, bg, canvas, cue,
      onGone: (g) => {
        gone.current = g;
        const v = videoRef.current;
        if (!v) return;
        if (g) { visible.current = false; pause(); return; }
        if (!inView.current) return;
        visible.current = true;
        if (v.paused && !v.ended && !userPaused.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) void play();
      },
    });
  }, [play, pause]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted && v.paused && !v.ended && visible.current) void play(true);
  };
  const togglePlay = () => (status === 'playing' || status === 'loading' ? pause(true) : void play(true));

  const showCenter = status === 'blocked' || status === 'ended' || (status === 'paused' && userPaused.current);
  const centerLabel = status === 'ended' ? 'Replay the film' : 'Play the film';

  return (
    <section id="film" className="alt" aria-labelledby="film-title">
      <div id="fm-run" ref={runRef}><div id="fm-stick" ref={stickRef}>
      <div className="wrap">
        <div className="fm-head" ref={headRef}>
          <p className="fm-k rv">The Story <span aria-hidden="true">•</span> Heena Igilena Raa 2026</p>
          <h2 id="film-title" className="rv">A Night. A&nbsp;Thousand Dreams.</h2>
          <p className="lede rv">Every dream has a story. Here’s ours.</p>
        </div>

        <div className="fm-stage rv" ref={stageRef}>
          <div ref={frameRef} className={`fm-frame is-${status}${started ? ' started' : ''}`}>
            <canvas ref={bgRef} className="fm-bgc" width={64} height={36} aria-hidden="true" />
            <span className="fm-bgdim" aria-hidden="true" />
            <video
              ref={videoRef}
              className="fm-video"
              muted
              playsInline
              preload="none"
              disablePictureInPicture
              aria-label="Heena Igilena Raa 2026 official introduction film"
              onClick={togglePlay}
            />
            <img
              ref={posterRef}
              className="fm-poster"
              src="/assets/video/hir-poster-960.webp"
              srcSet="/assets/video/hir-poster-960.webp 960w, /assets/video/hir-poster.webp 1920w"
              sizes="(min-width: 1120px) 1056px, 94vw"
              width={1920}
              height={1080}
              alt=""
              loading="lazy"
              decoding="async"
            />
            <span className="fm-veil" aria-hidden="true" />
            <span className="fm-spin" aria-hidden="true" />

            <button type="button" className={`fm-big${showCenter ? ' on' : ''}`} onClick={() => void play(true)} aria-label={centerLabel} tabIndex={showCenter ? 0 : -1}>
              <span className="fm-big-ic">{status === 'ended' ? <ReplayIcon /> : <PlayIcon />}</span>
              <span className="fm-big-tx">{status === 'ended' ? 'Watch again' : 'Play the film'}</span>
            </button>

            <div className="fm-bar">
              <button type="button" className="fm-btn" onClick={status === 'ended' ? () => void play(true) : togglePlay} aria-label={status === 'playing' || status === 'loading' ? 'Pause' : status === 'ended' ? 'Replay' : 'Play'}>
                {status === 'playing' || status === 'loading' ? <PauseIcon /> : status === 'ended' ? <ReplayIcon /> : <PlayIcon />}
              </button>
              <span className="fm-prog" aria-hidden="true"><span ref={progRef} /></span>
              <button type="button" className={`fm-btn fm-snd${muted ? ' muted' : ''}`} onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? 'Turn sound on' : 'Mute sound'}>
                <SoundIcon muted={muted} />
                <span className="fm-snd-tx">{muted ? 'Sound on' : 'Sound off'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <canvas ref={shardsRef} className="fm-shards" aria-hidden="true" />
      <div ref={cueRef} className="fm-cue" aria-hidden="true">
        <span className="fm-mouse"><i /></span>
        <span className="fm-swipe"><i /><i /></span>
        <span className="fm-cue-tx">Scroll to explore</span>
      </div>
      </div></div>
    </section>
  );
}
