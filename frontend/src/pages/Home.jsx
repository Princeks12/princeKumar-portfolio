import { lazy, Suspense, useCallback, useState } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import About from "../components/About";
import Skills from "../components/Skills";
import Footer from "../components/Footer";
import CinematicIntro from "../components/cinematic/CinematicIntro";
import ThreeParticleField from "../components/cinematic/ThreeParticleField";
import ScrollProgressBar from "../components/cinematic/ScrollProgressBar";

// Lazy-load heavier below-the-fold sections for optimal initial load performance
const Projects = lazy(() => import("../components/Projects"));
const Experience = lazy(() => import("../components/Experience"));
const Contact = lazy(() => import("../components/Contact"));

function SectionSkeleton({ id }) {
  return (
    <section id={id} className="section">
      <div className="container">
        <div className="h-44 rounded-3xl border border-white/[0.06] bg-white/[0.02] animate-pulse" />
      </div>
    </section>
  );
}

export default function Home() {
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === "undefined") return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setShowIntro(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-black text-zinc-100">
      {/* Subtle Film Grain Cinema Texture */}
      <div className="cinema-grain" aria-hidden="true" />

      {/* Top Hairline Scroll Indicator */}
      <ScrollProgressBar />

      {/* Persistent Subtle 3D Silver Ambient Starfield behind main portfolio */}
      {!showIntro && (
        <ThreeParticleField
          mode="ambient"
          className="fixed inset-0 w-full h-full z-0 opacity-60"
        />
      )}

      {/* 10-Stage Cinematic Intro Sequence */}
      {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}

      {/* Main Portfolio Experience */}
      <div className="relative z-10">
        <Navbar ready={!showIntro} />
        <main>
          <Hero
            introComplete={!showIntro}
            onReplayIntro={handleReplayIntro}
          />
          <About />
          <Skills />

          <Suspense fallback={<SectionSkeleton id="projects" />}>
            <Projects />
          </Suspense>

          <Suspense fallback={<SectionSkeleton id="experience" />}>
            <Experience />
          </Suspense>

          <Suspense fallback={<SectionSkeleton id="contact" />}>
            <Contact />
          </Suspense>
        </main>
        <Footer onReplayIntro={handleReplayIntro} />
      </div>
    </div>
  );
}
