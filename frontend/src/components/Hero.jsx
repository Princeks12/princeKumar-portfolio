import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowDownRight, ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { profile } from "../data/profile";
import profileImg from "../assets/prince.png";
import ParticlePortraitCanvas from "./cinematic/ParticlePortraitCanvas";
import MagneticButton from "./cinematic/MagneticButton";

export default function Hero({ introComplete = true, onReplayIntro }) {
  const heroRef = useRef(null);
  const [disperseCount, setDisperseCount] = useState(0);
  const [portraitMode, setPortraitMode] = useState("portrait");
  const [showPhoto, setShowPhoto] = useState(true);

  useEffect(() => {
    if (!introComplete) return;
    const el = heroRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 34,
        opacity: 0,
        duration: 1.05,
        stagger: 0.1,
        ease: "power4.out",
        clearProps: "transform",
      });

      gsap.from(".hero-wordmark", {
        y: 36,
        opacity: 0,
        letterSpacing: "0.09em",
        duration: 1.15,
        ease: "expo.out",
      });
    }, el);

    return () => ctx.revert();
  }, [introComplete]);

  const handleDisperseReassemble = () => {
    setPortraitMode("explode");
    setDisperseCount((c) => c + 1);
    window.setTimeout(() => {
      setPortraitMode("portrait");
    }, 520);
  };

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative min-h-screen flex flex-col justify-center pt-28 pb-16 sm:pt-32 lg:pt-28 overflow-hidden"
    >
      {/* Subtle Spotlight Behind Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] rounded-full silver-radial-glow opacity-55 blur-3xl"
      />

      <div className="container relative z-10">
        {/* Massive Animated Metallic PORTFOLIO Heading */}
        <div className="mb-8 sm:mb-10 lg:mb-12">
          <div className="hero-stagger flex items-center justify-between gap-4 mb-3">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              <span className="font-mono-tech text-[10px] sm:text-xs tracking-[0.32em] uppercase text-zinc-400">
                {profile.location} &nbsp;//&nbsp; AVAILABLE FOR OPPORTUNITIES
              </span>
            </div>

            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="hidden sm:inline-flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.24em] uppercase text-zinc-500 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw size={12} />
                Replay Intro
              </button>
            )}
          </div>

          <h1
            className="hero-wordmark font-display font-extrabold leading-[0.92] tracking-[0.02em] sm:tracking-[0.04em] metallic-title-3d metallic-sheen select-none max-w-full"
            style={{ fontSize: "clamp(1.65rem, 6.5vw, 6.4rem)" }}
          >
            PORTFOLIO
          </h1>

          <div className="cinema-hairline mt-4 sm:mt-6 opacity-70" />
        </div>

        {/* Main Split Hero Layout: Developer Identity Left + Interactive Particle Portrait Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Identity & CTAs */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <p className="hero-stagger font-mono-tech text-xs tracking-[0.3em] uppercase text-zinc-400 mb-3">
              00 // IDENTITY
            </p>

            <h2 className="hero-stagger font-display font-bold text-3xl sm:text-4xl md:text-5xl text-white tracking-[-0.02em] leading-[1.1]">
              {profile.name}
            </h2>

            <p className="hero-stagger font-heading text-lg sm:text-xl md:text-2xl mt-2.5 metallic-text font-medium">
              {profile.role}
            </p>

            <p className="hero-stagger text-zinc-300 text-base sm:text-lg mt-5 font-medium tracking-tight max-w-xl">
              {profile.tagline}
            </p>

            <p className="hero-stagger text-zinc-400 text-sm sm:text-base mt-3 leading-relaxed max-w-xl">
              {profile.summary}
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="hero-stagger flex flex-wrap items-center gap-4 mt-8">
              <MagneticButton>
                <a
                  href="#projects"
                  onClick={(e) => scrollToSection(e, "projects")}
                  className="btn btn-primary"
                >
                  View Projects
                  <ArrowRight size={16} />
                </a>
              </MagneticButton>

              <MagneticButton>
                <a
                  href="#contact"
                  onClick={(e) => scrollToSection(e, "contact")}
                  className="btn btn-outline"
                >
                  Contact Me
                  <ArrowDownRight size={16} />
                </a>
              </MagneticButton>
            </div>

            {/* Minimal Core Stack Strip */}
            <div className="hero-stagger mt-10 pt-6 border-t border-white/[0.08] w-full max-w-xl">
              <p className="font-mono-tech text-[10px] tracking-[0.28em] uppercase text-zinc-500 mb-3">
                CORE ARCHITECTURE
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono-tech text-xs text-zinc-400">
                <span>MongoDB</span>
                <span className="text-zinc-700">/</span>
                <span>Express.js</span>
                <span className="text-zinc-700">/</span>
                <span>React.js</span>
                <span className="text-zinc-700">/</span>
                <span>Node.js</span>
                <span className="text-zinc-700">/</span>
                <span>Java</span>
              </div>
            </div>
          </div>

          {/* Right Interactive Particle-Based Profile Portrait */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="hero-stagger relative w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[460px] aspect-square flex items-center justify-center">
              {/* Architectural Corner Reticles */}
              <span className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t border-l border-white/25" />
              <span className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t border-r border-white/25" />
              <span className="pointer-events-none absolute bottom-3 left-3 w-4 h-4 border-b border-l border-white/25" />
              <span className="pointer-events-none absolute bottom-3 right-3 w-4 h-4 border-b border-r border-white/25" />

              {/* Subtle Halo Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-full border border-white/[0.06]"
              />

              <div
                className={`absolute inset-0 transition-opacity duration-700 ${
                  showPhoto ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
              >
                <ParticlePortraitCanvas
                  imageSrc={profileImg}
                  phase={portraitMode}
                  interactive={introComplete && !showPhoto}
                  paused={!introComplete || showPhoto}
                  disperseTrigger={disperseCount}
                  showAura={true}
                />
              </div>

              {/* Real Photo (crossfades with particle portrait) */}
              <div
                className={`absolute inset-[9%] rounded-full overflow-hidden border border-white/20 shadow-[0_0_60px_rgba(255,255,255,0.12)] transition-all duration-700 ${
                  showPhoto ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
                }`}
              >
                <img
                  src={profileImg}
                  alt={profile.name}
                  decoding="async"
                  className="w-full h-full object-cover object-top grayscale-[35%] contrast-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                />
              </div>
            </div>

            {/* Interactive Particle Hint & Trigger */}
            <div className="hero-stagger flex items-center gap-4 mt-2">
              <button
                type="button"
                onClick={() => setShowPhoto((v) => !v)}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.22em] uppercase text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                {showPhoto ? "Show Particles" : "Show Photo"}
              </button>
              <span className="text-zinc-700">•</span>
              <button
                type="button"
                disabled={showPhoto}
                onClick={handleDisperseReassemble}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.22em] uppercase text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <Sparkles size={12} />
                Disperse
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Down Cue */}
      <a
        href="#about"
        onClick={(e) => scrollToSection(e, "about")}
        aria-label="Scroll to About section"
        className="hidden md:flex flex-col items-center gap-2 absolute bottom-6 left-1/2 -translate-x-1/2 font-mono-tech text-[10px] tracking-[0.3em] uppercase text-zinc-500 hover:text-white transition-colors"
      >
        <span>Scroll</span>
        <span className="w-[1px] h-7 bg-gradient-to-b from-white/50 to-transparent" />
      </a>
    </section>
  );
}
