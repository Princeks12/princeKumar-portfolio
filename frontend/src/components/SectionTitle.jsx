import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SectionTitle({ index = "01", tag, title, desc, align = "left" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll(".st-reveal"), {
        y: 32,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const alignCls =
    align === "center" ? "text-center items-center mx-auto" : "text-left items-start";

  return (
    <div ref={ref} className={`flex flex-col max-w-3xl mb-14 sm:mb-16 ${alignCls}`}>
      <div className="st-reveal inline-flex items-center gap-3 mb-4">
        <span className="font-mono-tech text-[11px] tracking-[0.28em] text-zinc-500">
          {index}
        </span>
        <span className="w-8 h-[1px] bg-white/25" />
        <span className="font-mono-tech text-[11px] tracking-[0.3em] uppercase text-zinc-300">
          {tag}
        </span>
      </div>

      <h2 className="st-reveal font-display font-bold tracking-[-0.02em] leading-[1.06] text-3xl sm:text-4xl md:text-5xl metallic-text">
        {title}
      </h2>

      {desc && (
        <p className="st-reveal text-zinc-400 mt-4 text-base sm:text-lg leading-relaxed max-w-2xl">
          {desc}
        </p>
      )}
    </div>
  );
}
