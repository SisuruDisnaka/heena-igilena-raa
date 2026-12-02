'use client';

import { useEffect, useState, type ReactNode } from 'react';

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

/** Live countdown. Uses an absolute timestamp (with +05:30 offset), so the visitor's device time zone is irrelevant.
 *  Renders nothing on the server and on first client render to avoid hydration mismatches. */
export function Countdown({ iso }: { iso: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const target = Date.parse(iso);
  let body: ReactNode = null;

  if (now !== null) {
    const d = target - now;
    if (d <= 0) {
      body = <div className="cdmsg">{now < target + DAY / 2 ? 'The night has begun' : 'Thank you for dreaming with us'}</div>;
    } else {
      const v = [Math.floor(d / DAY), Math.floor((d % DAY) / 3_600_000), Math.floor((d % 3_600_000) / 60_000), Math.floor((d % 60_000) / 1000)];
      const labels = ['Days', 'Hours', 'Minutes', 'Seconds'];
      body = (
        <div className="cd">
          {v.map((n, i) => (
            <div key={labels[i]}><b>{pad(n)}</b><small>{labels[i]}</small></div>
          ))}
        </div>
      );
    }
  }

  return (
    <div id="cd" className="late" role="timer" aria-label="Countdown to the event">
      {body}
    </div>
  );
}
