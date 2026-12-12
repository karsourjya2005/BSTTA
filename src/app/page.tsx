import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/sections/Footer";
import { GallerySection } from "@/components/sections/GallerySection";
import { HeroSection } from "@/components/sections/HeroSection";
import { Navbar } from "@/components/sections/Navbar";
import { NoticesSection } from "@/components/sections/NoticesSection";
import { ResultsSection } from "@/components/sections/ResultsSection";
import { TournamentsSection } from "@/components/sections/TournamentsSection";
import {
  getOfficeBearers,
  getPublicTournaments,
  getPublishedGalleryPhotos,
  getPublishedNotices,
  getPublishedResults,
  getSiteSettings,
} from "@/lib/supabase/server";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, officeBearers, notices, tournaments, results, galleryPhotos] =
    await Promise.all([
      getSiteSettings(),
      getOfficeBearers(),
      getPublishedNotices(),
      getPublicTournaments(),
      getPublishedResults(),
      getPublishedGalleryPhotos(),
    ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0E172A]">
      <Navbar settings={settings} />

      <main className="flex-1">
        <HeroSection settings={settings} photos={galleryPhotos} />
        <AboutSection settings={settings} officeBearers={officeBearers} />
        <NoticesSection notices={notices} />
        <TournamentsSection tournaments={tournaments} />
        <ResultsSection results={results} tournaments={tournaments} />
        <GallerySection photos={galleryPhotos} />
        <ContactSection settings={settings} />
      </main>

      <Footer settings={settings} />
    </div>
  );
}
