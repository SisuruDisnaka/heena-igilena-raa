import { event, formatEventDate } from '@/data/event';

interface InfoCard { label: string; value: string; sub?: string }

export function EventInfoSection() {
  const cards: InfoCard[] = [
    { label: 'Date', value: formatEventDate() },
    { label: 'Time', value: event.timeLabel, sub: event.timeZoneLabel },
    { label: 'Venue', value: event.venue },
    { label: 'Organizer', value: event.organizer },
    { label: 'Tickets', value: event.tickets },
    { label: 'Entry', value: event.entry },
    { label: 'Parking', value: event.parking },
    { label: 'Refreshments', value: event.refreshments },
    { label: 'Accessibility', value: event.accessibility },
    { label: 'Safety', value: event.safety },
  ].filter((c) => c.value);

  return (
    <section id="info">
      <div className="wrap">
        <h2 className="rv">Event Information</h2>
        <p className="lede rv">Everything you need to know about the night.</p>
        <div className="grid g2" id="infog">
          {cards.map((c) => (
            <div className="card rv" key={c.label}>
              <p className="k">{c.label}</p>
              <h3>{c.value}</h3>
              {c.sub && <p className="sub">{c.sub}</p>}
            </div>
          ))}
          {event.mapUrl && <a className="btn sec" href={event.mapUrl} target="_blank" rel="noopener">Open map and directions</a>}
        </div>
      </div>
    </section>
  );
}
