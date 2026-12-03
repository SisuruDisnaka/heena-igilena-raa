import { event, formatEventDate } from "./event";

const ann =
  "will be announced here and through the official channels as soon as the organisers confirm it.";

export const faqs: { q: string; a: string }[] = [
  {
    q: "When and where is the event?",
    a: `${formatEventDate()}, ${event.timeLabel}, at ${event.venue}.`,
  },
  {
    q: "How can I get tickets?",
    a: "Entry to HEENA IGILENA RAA 2026 is completely free! Everyone is welcome to join us and enjoy this special evening",
  },
  {
    q: "Who organises Heena Igilena Raa?",
    a: "The Students' Union of Faculty of Computing, University of Sri Jayewardenepura. 2026 is the second edition.",
  },
  {
    q: "How can I contact the organisers?",
    a:
      event.email || event.whatsapp
        ? "Use the email or WhatsApp options in the contact section below."
        : `Official contact details ${ann}`,
  },
];
