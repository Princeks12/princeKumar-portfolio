import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import ThreeParticleField from "./ThreeParticleField";
import ParticlePortraitCanvas from "./ParticlePortraitCanvas";
import profileImg from "../../assets/prince.png";
import { profile } from "../../data/profile";

const TITLE_LETTERS = "PORTFOLIO".split("");

/**
 * 10-Stage Cinematic Intro Sequence
 *
 * 1. Completely black void (#000000)
 * 2. Subtle glowing light awakens in center + anamorphic flare
 * 3 & 4. Individual 3D letters fly into screen and assemble
 * 5. Huge metallic 3D "PORTFOLIO" title holds with sweeping chrome sheen
 * 6. Three.js 3D particle nebula orbits around the typography
 * 7. Particle explosion & radial light shockwave
 * 8 & 9. Thousands of tiny silver particles reconstruct Prince's profile portrait
 * 10. Particles disperse smoothly as the stage transitions into the main portfolio homepage
 */
export default function CinematicIntro({ onComplete }) {
  const rootRef = useRef(null);
  const coreLightRef = useRef(null);
  const flareRef = useRef(null);
  const shockwaveRef = useRef(null);
  const titleWrapRef = useRef(null);
  const letterRefs = useRef([]);
  const subtitleTopRef = useRef(null);
  const subtitleBottomRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitCaptionRef = useRef(null);
  const realPhotoRef = useRef(null);
  const progressBarRef = useRef(null);
  const timelineRef = useRef(null);

  const [threeMode, setThreeMode] = useState("intro");
  const [portraitPhase, setPortraitPhase] = useState("orbit");
  const [exiting, setExiting] = useState(false);

  const finishIntro = () => {
    if (exiting) return;
    setExiting(true);
    if (timelineRef.current) {
      timelineRef.current.kill();
    }
    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.65,
      ease: "power2.inOut",
      onComplete: () => {
        onComplete?.();
      },
    });
  };

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      onComplete?.();
      return;
    }

    // Lock body scroll while intro is active
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") finishIntro();
    };
    window.addEventListener("keydown", onKeyDown);

    const ctx = gsap.context(() => {
      const letters = letterRefs.current.filter(Boolean);

      // Prepare individual letters scattered dramatically in 3D space
      letters.forEach((el, idx) => {
        const offsetFromCenter = idx - (letters.length - 1) / 2;
        const spreadX = offsetFromCenter * 115 + (idx % 2 === 0 ? -70 : 70);
        const spreadY = (idx % 2 === 0 ? -1 : 1) * (85 + Math.abs(offsetFromCenter) * 18);
        const rotY = offsetFromCenter * 18;
        const rotX = idx % 2 === 0 ? 48 : -48;

        gsap.set(el, {
          opacity: 0,
          x: spreadX,
          y: spreadY,
          z: -320 - Math.abs(offsetFromCenter) * 45,
          rotateX: rotX,
          rotateY: rotY,
          scale: 2.1,
          filter: "blur(14px)",
        });
      });

      gsap.set(coreLightRef.current, { opacity: 0, scale: 0.1 });
      gsap.set(flareRef.current, { opacity: 0, scaleX: 0 });
      gsap.set(shockwaveRef.current, { opacity: 0, scale: 0.25 });
      gsap.set([subtitleTopRef.current, subtitleBottomRef.current], {
        opacity: 0,
        y: 14,
      });
      gsap.set(portraitWrapRef.current, { opacity: 0, scale: 0.94 });
      gsap.set(portraitCaptionRef.current, { opacity: 0, y: 18 });
      gsap.set(realPhotoRef.current, { opacity: 0, scale: 1.08, filter: "blur(10px)" });

      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
      });
      timelineRef.current = tl;

      // Subtle timeline progress bar across entire sequence (~6.8s)
      gsap.to(progressBarRef.current, {
        scaleX: 1,
        duration: 6.7,
        ease: "none",
      });

      // Stage 1 -> 2: Center light awakening in pure black void
      tl.to(coreLightRef.current, {
        opacity: 1,
        scale: 1,
        duration: 1.05,
        ease: "power2.out",
      }, 0.25)
        .to(
          flareRef.current,
          {
            opacity: 0.9,
            scaleX: 1,
            duration: 0.95,
            ease: "expo.out",
          },
          0.45
        )
        .to(
          flareRef.current,
          {
            opacity: 0.22,
            scaleX: 1.35,
            duration: 0.9,
            ease: "power2.inOut",
          },
          1.25
        );

      // Stage 3 & 4: Individual 3D letters fly into screen and assemble into "PORTFOLIO"
      tl.to(
        letters,
        {
          opacity: 1,
          x: 0,
          y: 0,
          z: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.35,
          stagger: {
            each: 0.065,
            from: "center",
          },
          ease: "expo.out",
        },
        1.0
      );

      // Stage 5: Huge metallic 3D title + cinema metadata reveal
      tl.to(
        [subtitleTopRef.current, subtitleBottomRef.current],
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
        },
        2.05
      );

      // Subtle dramatic push-in on assembled metallic title
      tl.to(
        titleWrapRef.current,
        {
          scale: 1.045,
          duration: 1.35,
          ease: "sine.inOut",
        },
        2.15
      );

      // Stage 6 & 7: Particle explosion & shockwave shatter
      tl.add(() => {
        setThreeMode("explode");
        setPortraitPhase("explode");
      }, 3.45);

      tl.to(
        portraitWrapRef.current,
        {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          ease: "power2.out",
        },
        3.45
      )
        .to(
          shockwaveRef.current,
          {
            opacity: 0.85,
            scale: 2.8,
            duration: 0.55,
            ease: "expo.out",
          },
          3.45
        )
        .to(
          shockwaveRef.current,
          {
            opacity: 0,
            duration: 0.65,
            ease: "power2.out",
          },
          3.75
        )
        .to(
          letters,
          {
            opacity: 0,
            scale: 1.55,
            filter: "blur(18px)",
            x: (i) => (i - 4) * 55,
            y: (i) => (i % 2 === 0 ? -42 : 42),
            duration: 0.72,
            stagger: { each: 0.02, from: "center" },
            ease: "power3.in",
          },
          3.45
        )
        .to(
          [subtitleTopRef.current, subtitleBottomRef.current],
          {
            opacity: 0,
            y: -10,
            duration: 0.4,
            ease: "power2.in",
          },
          3.45
        );

      // Stage 8 & 9: Thousands of silver particles reconstruct Prince's profile portrait
      tl.add(() => {
        setThreeMode("portrait");
        setPortraitPhase("portrait");
      }, 4.05);

      tl.to(
        portraitCaptionRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power3.out",
        },
        4.75
      );

      // Particles resolve into the real photograph
      tl.to(
        realPhotoRef.current,
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.9,
          ease: "power2.out",
        },
        5.0
      );

      // Stage 10: Brief disperse shimmer & cinematic dissolve into the main Hero homepage
      tl.add(() => {
        setPortraitPhase("explode");
        setThreeMode("ambient");
      }, 6.15);

      tl.to(
        [portraitWrapRef.current, portraitCaptionRef.current, coreLightRef.current, realPhotoRef.current],
        {
          opacity: 0,
          scale: 1.07,
          duration: 0.75,
          ease: "power2.inOut",
        },
        6.2
      ).to(
        rootRef.current,
        {
          opacity: 0,
          duration: 0.65,
          ease: "power2.inOut",
          onComplete: () => {
            onComplete?.();
          },
        },
        6.45
      );
    }, rootRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label="Cinematic Portfolio Introduction"
      className="fixed inset-0 z-[100] bg-black overflow-hidden flex items-center justify-center select-none"
    >
      {/* 3D WebGL Particle Nebula orbiting around typography */}
      <ThreeParticleField
        mode={threeMode}
        className="absolute inset-0 w-full h-full"
      />

      {/* Central Volumetric White Glow */}
      <div
        ref={coreLightRef}
        aria-hidden="true"
        className="pointer-events-none absolute w-[360px] h-[360px] sm:w-[540px] sm:h-[540px] rounded-full silver-radial-glow blur-2xl"
      />

      {/* Anamorphic Horizontal Lens Flare */}
      <div
        ref={flareRef}
        aria-hidden="true"
        className="pointer-events-none absolute w-[88vw] max-w-[960px] h-[2px] anamorphic-flare blur-[0.5px]"
      />

      {/* Shockwave Ring on Particle Explosion */}
      <div
        ref={shockwaveRef}
        aria-hidden="true"
        className="pointer-events-none absolute w-[240px] h-[240px] rounded-full border border-white/60 shadow-[0_0_90px_rgba(255,255,255,0.45)]"
      />

      {/* Stage 3–5: 3D Assembling Metallic PORTFOLIO Title */}
      <div
        ref={titleWrapRef}
        className="relative z-20 flex flex-col items-center justify-center px-4 text-center"
        style={{ perspective: "1200px" }}
      >
        <p
          ref={subtitleTopRef}
          className="font-mono-tech text-[10px] sm:text-xs tracking-[0.42em] uppercase text-zinc-400 mb-5 sm:mb-7"
        >
          {profile.name} &nbsp;//&nbsp; {profile.role}
        </p>

        <h1
          aria-label="PORTFOLIO"
          className="font-display font-extrabold tracking-[0.02em] sm:tracking-[0.05em] leading-none flex items-center justify-center max-w-full"
          style={{
            fontSize: "clamp(1.75rem, 6.8vw, 7.1rem)",
            transformStyle: "preserve-3d",
          }}
        >
          {TITLE_LETTERS.map((char, idx) => (
            <span
              key={idx}
              ref={(el) => {
                letterRefs.current[idx] = el;
              }}
              className="inline-block metallic-title-3d metallic-sheen will-change-transform"
            >
              {char}
            </span>
          ))}
        </h1>

        <p
          ref={subtitleBottomRef}
          className="font-mono-tech text-[10px] sm:text-xs tracking-[0.35em] uppercase text-zinc-500 mt-6 sm:mt-8"
        >
          CRAFTING SCALABLE DIGITAL EXPERIENCES
        </p>
      </div>

      {/* Stage 8–9: Particle Portrait Reconstruction Layer */}
      <div
        ref={portraitWrapRef}
        className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-4"
      >
        <div className="relative w-[290px] h-[290px] sm:w-[410px] sm:h-[410px] md:w-[470px] md:h-[470px]">
          <ParticlePortraitCanvas
            imageSrc={profileImg}
            phase={portraitPhase}
            interactive={false}
            showAura={true}
          />
          <div
            ref={realPhotoRef}
            className="absolute inset-[11%] z-20 rounded-full overflow-hidden border border-white/25 shadow-[0_0_80px_rgba(255,255,255,0.18)]"
          >
            <img
              src={profileImg}
              alt={profile.name}
              className="w-full h-full object-cover object-top grayscale-[35%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          </div>
        </div>
        <div
          ref={portraitCaptionRef}
          className="mt-2 text-center"
        >
          <p className="font-display text-sm sm:text-base tracking-[0.34em] uppercase metallic-text">
            {profile.name}
          </p>
          <p className="font-mono-tech text-[10px] tracking-[0.3em] uppercase text-zinc-500 mt-1.5">
            {profile.role}
          </p>
        </div>
      </div>

      {/* Discrete Skip Control */}
      <button
        type="button"
        onClick={finishIntro}
        className="fixed bottom-7 right-6 sm:bottom-9 sm:right-10 z-40 font-mono-tech text-[11px] tracking-[0.26em] uppercase text-zinc-400 hover:text-white border border-white/15 hover:border-white/45 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full transition-all duration-300 cursor-pointer"
      >
        Skip Intro
      </button>

      {/* Hairline Cinema Progress Bar */}
      <div className="fixed bottom-0 left-0 right-0 h-[2px] bg-white/10 z-40">
        <div
          ref={progressBarRef}
          className="h-full w-full bg-gradient-to-r from-zinc-600 via-white to-zinc-300 origin-left scale-x-0"
        />
      </div>
    </div>
  );
}
