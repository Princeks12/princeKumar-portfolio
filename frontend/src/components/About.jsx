import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Code2, GraduationCap, Layers, Server } from "lucide-react";
import SectionTitle from "./SectionTitle";
import { profile } from "../data/profile";
import profileImg from "../assets/prince.png";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".about-card", {
        y: 38,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 78%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const pillars = [
    {
      icon: Layers,
      code: "01",
      title: "MERN Stack Craft",
      text: profile.aboutStory.mernExperience,
    },
    {
      icon: Code2,
      code: "02",
      title: "Engineering Approach",
      text: profile.aboutStory.approach,
    },
    {
      icon: Server,
      code: "03",
      title: "Scalable Systems Focus",
      text: profile.aboutStory.scalableInterest,
    },
  ];

  return (
    <section id="about" ref={sectionRef} className="section">
      <div className="container">
        <div className="cinema-hairline mb-16 sm:mb-20 opacity-40" />

        <SectionTitle
          index="01"
          tag="About"
          title="Engineering Clean, Scalable Full-Stack Experiences"
          desc={profile.aboutStory.intro}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Narrative Engineering Pillars */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-5">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.code}
                  className="about-card cinema-card rounded-3xl p-6 sm:p-8"
                >
                  <div className="flex items-start gap-5">
                    <div className="h-11 w-11 shrink-0 rounded-2xl border border-white/15 bg-white/[0.04] flex items-center justify-center text-white">
                      <Icon size={20} strokeWidth={1.6} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-mono-tech text-[11px] text-zinc-500">
                          {pillar.code}
                        </span>
                        <h3 className="font-heading text-lg sm:text-xl font-semibold text-white">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="text-zinc-400 text-sm sm:text-[15px] leading-relaxed">
                        {pillar.text}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Dossier Column: Photo, Education & Problem Solving */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* Framed Portrait Photo */}
            <figure className="about-card cinema-card rounded-3xl p-3 group overflow-hidden">
              <div className="relative aspect-[4/5] rounded-[20px] overflow-hidden bg-black">
                <img
                  src={profileImg}
                  alt={profile.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top grayscale contrast-[1.08] brightness-90 transition-all duration-700 ease-out group-hover:grayscale-0 group-hover:brightness-100 group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent"
                />
                <span className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t border-l border-white/40" />
                <span className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t border-r border-white/40" />
                <figcaption className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="font-display font-bold text-lg tracking-[0.08em] uppercase metallic-text">
                    {profile.name}
                  </p>
                  <p className="font-mono-tech text-[10px] tracking-[0.26em] uppercase text-zinc-400 mt-1">
                    {profile.role}
                  </p>
                </figcaption>
              </div>
            </figure>

            <div className="about-card cinema-card rounded-3xl p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.25em] uppercase text-zinc-400 mb-5">
                  <GraduationCap size={16} className="text-white" />
                  Education
                </div>

                <h3 className="font-heading text-xl font-semibold text-white">
                  {profile.education.degree}
                </h3>
                <p className="text-zinc-300 text-sm mt-2 leading-relaxed">
                  {profile.education.institution}
                </p>
                <p className="font-mono-tech text-xs text-zinc-500 mt-3">
                  {profile.education.period}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-white/[0.08]">
                <p className="font-mono-tech text-[11px] tracking-[0.25em] uppercase text-zinc-400 mb-4">
                  Problem Solving
                </p>
                <ul className="space-y-3">
                  {profile.achievements.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-zinc-300 leading-relaxed"
                    >
                      <span className="mt-2 h-1 w-1 rounded-full bg-white shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Compact Metadata Card */}
            <div className="about-card cinema-card rounded-3xl p-6">
              <div className="grid grid-cols-2 gap-4 font-mono-tech text-xs">
                <div>
                  <span className="text-zinc-500 block text-[10px] tracking-[0.22em] uppercase mb-1">
                    Location
                  </span>
                  <span className="text-zinc-200">{profile.location}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px] tracking-[0.22em] uppercase mb-1">
                    Languages
                  </span>
                  <span className="text-zinc-200">
                    {profile.languages.join(", ")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
