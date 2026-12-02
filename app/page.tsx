import { Navigation } from '@/components/layout/Navigation';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/hero/Hero';
import { StorySection } from '@/components/sections/StorySection';
import { FilmSection } from '@/components/sections/FilmSection';
import { ObjectivesSection } from '@/components/sections/ObjectivesSection';
import { PerformancesSection } from '@/components/sections/PerformancesSection';
import { GallerySection } from '@/components/sections/GallerySection';
import { EventInfoSection } from '@/components/sections/EventInfoSection';
import { FaqSection } from '@/components/sections/FaqSection';
import { CommitmentSection } from '@/components/sections/CommitmentSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { Lightbox } from '@/components/sections/Lightbox';
import { LegacyEffects } from '@/components/animations/LegacyEffects';
import { gallery } from '@/data/gallery';

export default function Page() {
  return (
    <>
      <div id="stars" aria-hidden="true" />
      <button id="skip" type="button" aria-label="Skip intro">හැර යන්න</button>
      <Navigation />
      <main>
        <Hero />
        <StorySection />
        <FilmSection />
        <ObjectivesSection />
        <PerformancesSection />
        <GallerySection />
        <EventInfoSection />
        <FaqSection />
        <CommitmentSection />
        <ContactSection />
      </main>
      <Footer />
      <Lightbox />
      <LegacyEffects gallery={gallery} />
    </>
  );
}
