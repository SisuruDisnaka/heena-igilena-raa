import { Countdown } from './Countdown';
import { event, formatEventDate } from '@/data/event';

export function Hero() {
  return (
      <header id="home">
        <div id="sky" aria-hidden="true">
          <div className="cloud c1 hs"></div><div className="cloud c2 hs"></div>
        </div>
        <i className="sp sp1"></i><div className="moonbox" aria-hidden="true"><div className="moon"><img className="tex" src="/assets/moon.png" width={820} height={820} alt="" decoding="async" fetchPriority="high" draggable={false} /><div className="dim"></div><div className="lit"></div></div><img className="mlogo" alt="" src="/assets/logo.webp" /></div>
        <i className="sp sp2"></i><div className="hero-in">
    
          <div className="ttl">
            <h1 className="sr">Heena Igilena Raa 2026</h1>
            <p className="tag"><span>අපූර්ව හීන වල නොදුටු ඉසව් සොයා යන...</span> <span className="s2">හීන ඉගිලෙන රෑ</span></p>
          </div>
          <Countdown iso={event.startISO} />
          <p className="when late" id="when">{formatEventDate()} · {event.startTime}
              <span className="wv"> · {event.venue}</span></p>
          <div className="acts late"><a className="btn pri" href="#story">Explore the Experience</a><a className="btn sec" href="#info">Event Information</a></div>
          <a className="scroll late" href="#story">Scroll to begin ↓</a>
        </div>
      </header>
  );
}
