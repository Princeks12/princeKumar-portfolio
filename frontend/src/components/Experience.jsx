import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, Calendar, MapPin } from "lucide-react";
import SectionTitle from "./SectionTitle";
import { profile } from "../data/profile";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".exp-spine", {
        scaleY: 0,
        transformOrigin: "top center",
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 78%",
          once: true,
        },
      });

      gsap.from(".exp-card", {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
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

  return (
    <section id="experience" ref={sectionRef} className="section">
      <div className="container">
        <div className="cinema-hairline mb-16 sm:mb-20 opacity-40" />

        <SectionTitle
          index="04"
          tag="Experience"
          title="Industry Experience"
          desc="Hands-on engineering experience building and shipping full-stack MERN products."
        />

        <div className="relative max-w-4xl">
          {/* Glowing Vertical Timeline Spine */}
          <div
            aria-hidden="true"
            className="exp-spine hidden sm:block absolute left-5 top-3 bottom-3 w-[1px] bg-gradient-to-b from-white/55 via-white/15 to-transparent"
          />

          <div className="space-y-8">
            {profile.experience.map((item, idx) => (
              <div
                key={`${item.company}-${idx}`}
                className="exp-card relative sm:pl-14"
              >
                {/* Node Dot */}
                <span
                  aria-hidden="true"
                  className="hidden sm:flex absolute left-[13px] top-8 h-3.5 w-3.5 rounded-full bg-black border-2 border-white shadow-[0_0_16px_rgba(255,255,255,0.65)]"
                />

                <div className="cinema-card rounded-3xl p-6 sm:p-9">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.24em] uppercase text-zinc-400 mb-2">
                        <Briefcase size={13} className="text-white" />
                        <span>{item.company}</span>
                      </div>
                      <h3 className="font-display font-bold text-2xl sm:text-3xl text-white">
                        {item.role}
                      </h3>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1.5 font-mono-tech text-xs text-zinc-400 shrink-0">
                      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/12 bg-white/[0.03] text-zinc-200">
                        <Calendar size={12} />
                        {item.date}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-zinc-500 px-1">
                        <MapPin size={12} />
                        {item.location}
                      </span>
                    </div>
                  </div>

                  <div className="cinema-hairline my-6 opacity-40" />

                  <ul className="grid grid-cols-1 gap-3.5">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3.5 text-zinc-300 text-sm sm:text-base leading-relaxed"
                      >
                        <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-white/75 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
