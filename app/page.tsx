import Navbar from "@/components/Navbar";
import HeroSearchSection from "@/components/HeroSearchSection";
import CreatorCardsSection from "@/components/CreatorCardsSection";
import LogoCtaBannerSection from "@/components/LogoCtaBannerSection";
import PlatformIntroSection from "@/components/PlatformIntroSection";
import VideoShowcaseSection from "@/components/VideoShowcaseSection";
import LineArtSection from "@/components/LineArtSection";
import LatestUpdatesSection from "@/components/LatestUpdatesSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F7F6F3] text-[#111113]">
      <Navbar />
      <HeroSearchSection />
      <CreatorCardsSection />
      <LogoCtaBannerSection />
      <PlatformIntroSection />
      <VideoShowcaseSection />
      <LineArtSection />
      <LatestUpdatesSection />
      <Footer />
    </main>
  );
}