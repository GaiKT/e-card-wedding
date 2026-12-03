import Navigation from "./components/Navigation";
import HeroSection from "./components/HeroSection";
import TogetherSection from "./components/TogetherSection";
import OurStorySection from "./components/OurStorySection";
import WeddingRecapSection from "./components/WeddingRecapSection";
import InvitationPreviewSection from "./components/InvitationPreviewSection";
import GallerySection from "./components/GallerySection";
import BlessingWallSection from "./components/BlessingWallSection";
import TimeCapsuleSection from "./components/TimeCapsuleSection";
import ThankYouSection from "./components/ThankYouSection";
import SmoothScroll from "./components/SmoothScroll";
import BrowserExtensionHandler from "./components/BrowserExtensionHandler";
import MusicPlayer from "./components/MusicPlayer";
import LandingGate from "./components/LandingGate";
import SilkBackdrop from "./components/SilkBackdrop";
import { toPublicLetters } from "@/data/time-capsule";

// Re-render at most hourly so time-capsule letters unlock without a redeploy.
export const revalidate = 3600;

export default function Home() {
  const letters = toPublicLetters(Date.now());

  return (
    <main className="min-h-screen relative">
      {/* Silk shows through transparent sections; white sections cover it. */}
      <SilkBackdrop />
      <LandingGate />

      <BrowserExtensionHandler />
      <Navigation />
      <SmoothScroll />
      <MusicPlayer />

      <div id="hero">
        <HeroSection />
      </div>

      <div id="together">
        <TogetherSection />
      </div>

      <div id="story">
        <OurStorySection />
      </div>

      <div id="recap">
        <WeddingRecapSection />
      </div>

      <div id="invitation">
        <InvitationPreviewSection />
      </div>

      <div id="gallery">
        <GallerySection />
      </div>

      <div id="blessings">
        <BlessingWallSection />
      </div>

      <div id="capsule">
        <TimeCapsuleSection letters={letters} />
      </div>

      <ThankYouSection />
    </main>
  );
}
