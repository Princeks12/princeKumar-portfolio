import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import SectionTitle from "./SectionTitle";
import { profile } from "../data/profile";

gsap.registerPlugin(ScrollTrigger);

export default function Skills() {
  const sectionRef = useRef(null);
  const [hoveredSkill, setHoveredSkill] = useState(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".skill-pill-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.045,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".skill-group-card", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".skill-groups-grid",
          start: "top 84%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section id="skills" ref={sectionRef} className="section">
      <div className="container">
        <div className="cinema-hairline mb-16 sm:mb-20 opacity-40" />

        <SectionTitle
          index="02"
          tag="Skills"
          title="Technical Arsenal"
          desc="Core full-stack technologies, backend primitives, and engineering tools I use to build production-grade applications."
        />

        {/* Interactive Core Typography Ribbon — All 10 Primary Skills */}
        <div className="flex flex-wrap gap-3 sm:gap-3.5 mb-14">
          {profile.skills.map((skill, idx) => {
            const isHovered = hoveredSkill === skill;
            return (
              <motion.div
                key={skill}
                onHoverStart={() => setHoveredSkill(skill)}
                onHoverEnd={() => setHoveredSkill(null)}
                whileHover={{ y: -3, scale: 1.03 }}
                transition={{ type: "spring", stiffness: 360, damping: 24 }}
                className="skill-pill-reveal relative group cursor-default"
              >
                <div
                  className={`px-5 sm:px-6 py-3 sm:py-3.5 rounded-full border transition-all duration-300 flex items-center gap-3 ${
                    isHovered
                      ? "bg-white text-black border-white shadow-[0_0_32px_rgba(255,255,255,0.28)]"
                      : "bg-white/[0.025] text-zinc-200 border-white/12 hover:border-white/35"
                  }`}
                >
                  <span
                    className={`font-mono-tech text-[10px] transition-colors ${
                      isHovered ? "text-black/60" : "text-zinc-600"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-heading font-medium text-sm sm:text-base tracking-wide">
                    {skill}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Categorized Glowing Architectural Skill Cards */}
        <div className="skill-groups-grid grid grid-cols-1 md:grid-cols-2 gap-6">
          {profile.skillGroups.map((group) => (
            <div
              key={group.index}
              className="skill-group-card cinema-card rounded-3xl p-6 sm:p-8 group overflow-hidden"
            >
              {/* Subtle top-right volumetric corner light on hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-white/[0.05] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {group.category}
                  </h3>
                  <span className="font-mono-tech text-xs text-zinc-600 group-hover:text-zinc-300 transition-colors">
                    {group.index}
                  </span>
                </div>
                <p className="text-zinc-500 text-sm mb-6">{group.subtitle}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {group.items.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-2xl border border-white/[0.07] bg-black/50 px-4 py-3.5 hover:border-white/25 hover:bg-white/[0.03] transition-all duration-300"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading font-medium text-sm text-zinc-100">
                          {item.name}
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-white/40 group-hover:bg-white/80 transition-colors" />
                      </div>
                      <p className="font-mono-tech text-[11px] text-zinc-500 mt-1">
                        {item.tag}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
