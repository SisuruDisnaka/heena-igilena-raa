import { event } from "@/data/event";
import { contacts, socialLinks, telHref } from "@/data/contacts";
import { ContactForm } from "./ContactForm";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"
      />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M16.6 3h-3.1v12.3a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.5a5.8 5.8 0 1 0 5 5.8V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-4.3-4.4Z"
      />
    </svg>
  );
}

export function ContactSection() {
  return (
    <section id="contact" className="alt">
      <div className="wrap">
        <h2 className="rv">We’re Here to Help</h2>
        <p className="lede rv">
          Questions about the night? Reach out to our organising committee
          directly by phone or email.
        </p>

        <ul className="ct-grid">
          {contacts.map((c) => (
            <li key={c.name} className="ct-card rv">
              <div className="ct-ph">
                <img
                  src={c.photo}
                  alt={`Portrait of ${c.name}`}
                  width={166}
                  height={190}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <h3>{c.name}</h3>
              <p className="ct-role">{c.role}</p>
              {c.org && <p className="ct-org">{c.org}</p>}
              {c.email && (
                <a className="ct-mail" href={`mailto:${c.email}`}>
                  {c.email.split("@")[0]}
                  <wbr />@{c.email.split("@")[1]}
                </a>
              )}
              <a
                className="ct-tel"
                href={telHref(c.phone)}
                aria-label={`Call ${c.name} on ${c.phone}`}
              >
                {c.phone}
              </a>
            </li>
          ))}
        </ul>

        <div className="ct-social rv">
          <a
            className="ct-soc"
            href={socialLinks.facebook}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="ct-ic">
              <FacebookIcon />
            </span>
            <span>
              <b>Follow us on Facebook</b>
              <small>Heena Igilena Raa – official page</small>
            </span>
          </a>
          {socialLinks.tiktok ? (
            <a
              className="ct-soc"
              href={socialLinks.tiktok}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="ct-ic">
                <TikTokIcon />
              </span>
              <span>
                <b>Follow us on TikTok</b>
                <small>Heena Igilena Raa – official page</small>
              </span>
            </a>
          ) : (
            <div className="ct-soc ct-soon" aria-disabled="true">
              <span className="ct-ic">
                <TikTokIcon />
              </span>
              <span>
                <b>Follow us on TikTok</b>
                <small>Official page coming soon</small>
              </span>
            </div>
          )}
        </div>

        {(event.whatsapp || event.email) && (
          <div id="contactbox">
            {event.whatsapp && (
              <a
                className="btn pri"
                href={`https://wa.me/${event.whatsapp}`}
                target="_blank"
                rel="noopener"
              >
                Chat on WhatsApp
              </a>
            )}
            {event.email && <ContactForm email={event.email} />}
          </div>
        )}
      </div>
    </section>
  );
}
