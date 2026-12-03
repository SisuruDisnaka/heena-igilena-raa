/** Approved event information. Single source of truth for the countdown, hero, event info, FAQ and metadata. */
export const event = {
  name: 'HEENA IGILENA RAA 2026',
  sinhalaName: 'හීන ඉගිලෙන රෑ 2026',
  organizer: "Students' Union of Faculty of Computing, University of Sri Jayewardenepura",
  /** Exact countdown target (Asia/Colombo, UTC+05:30). */
  startISO: '2026-12-07T18:00:00+05:30',
  startTime: '6:00 PM',
  timeLabel: '6:00 PM onwards',
  timeZoneLabel: 'Sri Lanka Standard Time (UTC+05:30)',
  venue: 'University of Sri Jayewardenepura',
  /** Optional details: add only when the organisers confirm them. Empty values are hidden. */
  tickets: '' as string,
  entry: '' as string,
  parking: '' as string,
  refreshments: '' as string,
  accessibility: '' as string,
  safety: '' as string,
  mapUrl: '' as string,
  /** Contact: left empty until verified details are supplied. */
  email: '' as string,
  whatsapp: '' as string,
  social: [] as { name: string; url: string }[],
} as const;

export function formatEventDate(): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Colombo' }).format(new Date(event.startISO));
}
