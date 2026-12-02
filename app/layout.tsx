import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { event } from "@/data/event";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-manrope",
  display: "swap",
});
const sinhala = localFont({
  src: "../public/assets/fonts/Atlas-Chirani-Regular.ttf",
  variable: "--font-si",
  display: "swap",
});

const description =
  "HEENA IGILENA RAA 2026 (හීන ඉගිලෙන රෑ 2026): a celebration of creativity, passion and artistic expression by the Faculty of Computing, University of Sri Jayewardenepura. 7 December 2026, 6:00 PM onwards.";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"; // set to the confirmed domain on Vercel

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${event.sinhalaName} | ${event.name}`,
  description,
  openGraph: {
    type: "website",
    title: `${event.sinhalaName} | ${event.name}`,
    description:
      "A celebration of creativity, passion and artistic expression. 7 December 2026, 6:00 PM onwards, University of Sri Jayewardenepura.",
    images: [
      { url: "/assets/og.png", width: 1200, height: 630, alt: event.name },
    ],
  },
  twitter: { card: "summary_large_image", images: ["/assets/og.png"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#120216",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: event.name,
  alternateName: event.sinhalaName,
  startDate: event.startISO,
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: event.venue,
    address: { "@type": "PostalAddress", addressCountry: "LK" },
  },
  organizer: { "@type": "Organization", name: event.organizer },
};

/* Runs before first paint: the cinematic intro (body.intro) plays on every full page load, including refreshes, unless the
   visitor prefers reduced motion. Like a first visit it starts from the top of the page (a refresh would otherwise restore
   the old scroll position and play the intro off-screen), except when the URL points at a section (#hash). */
const introGate =
  "try{if(!matchMedia('(prefers-reduced-motion:reduce)').matches){document.body.classList.add('intro');if(!location.hash&&'scrollRestoration' in history){history.scrollRestoration='manual';scrollTo(0,0)}}}catch(e){}";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} ${sinhala.variable}`}
    >
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
