import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Layers, Lock, ShoppingBag, Sparkles } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import SectionTitle from "./SectionTitle";
import { profile } from "../data/profile";
import api from "../services/api";

gsap.registerPlugin(ScrollTrigger);

/**
 * Architectural dark-metallic visual preview when a project has no custom screenshot URL.
 */
function ProjectPreviewFrame({ project, index }) {
  if (project.image) {
    return (
      <img
        src={project.image}
        alt={project.title}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
    );
  }

  const isCommerce =
    project.accent === "commerce" ||
    project.title.toLowerCase().includes("forever");

  return (
    <div className="relative w-full h-full bg-[#050507] overflow-hidden flex flex-col justify-between p-5 sm:p-6 select-none">
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.14) 1px, transparent 1px)",
          backgroundSize: "38px 38px",
        }}
      />

      {/* Volumetric radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 right-0 w-72 h-72 rounded-full silver-radial-glow blur-2xl opacity-80 group-hover:scale-125 transition-transform duration-700"
      />

      {/* Top mini browser header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="h-2 w-2 rounded-full bg-white/30" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/10" />
        </div>
        <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-zinc-500 truncate">
          {project.category || "MERN APPLICATION"} // 0{index + 1}
        </span>
      </div>

      {/* Central Sculptural Typography + Interactive Wireframe Accent */}
      <div className="relative z-10 my-auto py-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-black/60 backdrop-blur-md mb-3">
          {isCommerce ? (
            <ShoppingBag size={12} className="text-zinc-200" />
          ) : (
            <Sparkles size={12} className="text-zinc-200" />
          )}
          <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-zinc-300">
            {isCommerce ? "Stripe • Razorpay • JWT" : "Storefront • Admin • Inventory"}
          </span>
        </div>

        <p className="font-display font-extrabold text-xl sm:text-2xl xl:text-[26px] tracking-[0.03em] leading-tight metallic-text break-words transition-transform duration-500 group-hover:translate-x-1">
          {project.shortTitle || project.title.split(" ")[0].toUpperCase()}
        </p>

        {/* Minimalist UI module preview bars */}
        <div className="mt-3.5 grid grid-cols-3 gap-2.5 max-w-sm">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2">
            <Layers size={12} className="text-zinc-400 mb-1.5" />
            <div className="h-1.5 w-10 rounded-full bg-white/30" />
            <div className="h-1 w-7 rounded-full bg-white/10 mt-1.5" />
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2">
            <Lock size={12} className="text-zinc-400 mb-1.5" />
            <div className="h-1.5 w-12 rounded-full bg-white/25" />
            <div className="h-1 w-8 rounded-full bg-white/10 mt-1.5" />
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2">
            <ShoppingBag size={12} className="text-zinc-400 mb-1.5" />
            <div className="h-1.5 w-9 rounded-full bg-white/25" />
            <div className="h-1 w-6 rounded-full bg-white/10 mt-1.5" />
          </div>
        </div>
      </div>

      {/* Bottom hairline status */}
      <div className="relative z-10 flex items-center justify-between pt-2.5 border-t border-white/[0.08] font-mono-tech text-[10px] tracking-[0.22em] uppercase text-zinc-500">
        <span>FULL-STACK MERN</span>
        <span>{project.year || "2026"}</span>
      </div>
    </div>
  );
}

export default function Projects() {
  const sectionRef = useRef(null);
  const [projects, setProjects] = useState(profile.projects);
  const [notice, setNotice] = useState("");

  // Optionally sync admin-managed projects from backend without breaking offline viewing
  useEffect(() => {
    let active = true;
    api
      .get("/projects")
      .then(({ data }) => {
        if (!active) return;
        const remote = Array.isArray(data?.projects)
          ? data.projects
          : Array.isArray(data)
            ? data
            : [];
        if (remote.length > 0) {
          const normalized = remote.map((p) => ({
            id: p._id || p.title,
            title: p.title,
            shortTitle: p.title?.split(" ")[0]?.toUpperCase() || "PROJECT",
            category: "Full-Stack Project",
            description: p.description,
            stack: Array.isArray(p.technologies)
              ? p.technologies
              : Array.isArray(p.stack)
                ? p.stack
                : [],
            live: p.liveLink || p.live || "#",
            github: p.githubLink || p.github || profile.github,
            image: p.image || "",
            featured: p.featured ?? true,
          }));
          setProjects(normalized);
        }
      })
      .catch(() => {
        // Fallback cleanly to authentic projects in profile.js
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".project-card-reveal", {
        y: 44,
        opacity: 0,
        duration: 0.95,
        stagger: 0.16,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 76%",
          once: true,
        },
      });

      gsap.from(".project-media-reveal", {
        clipPath: "inset(14% 0% 14% 0% round 20px)",
        scale: 1.06,
        duration: 1.15,
        stagger: 0.16,
        ease: "expo.out",
        scrollTrigger: {
          trigger: el,
          start: "top 76%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [projects.length]);

  const handleLiveClick = (e, project) => {
    if (!project.live || project.live === "#") {
      e.preventDefault();
      setNotice(
        `Live deployment URL for "${project.title}" can be viewed via GitHub or added in the Admin Panel.`
      );
      window.setTimeout(() => setNotice(""), 4500);
    }
  };

  return (
    <section id="projects" ref={sectionRef} className="section">
      <div className="container">
        <div className="cinema-hairline mb-16 sm:mb-20 opacity-40" />

        <SectionTitle
          index="03"
          tag="Projects"
          title="Selected Works"
          desc="Production MERN stack web applications engineered with full authentication, admin workflows, REST APIs, and responsive interfaces."
        />

        {notice && (
          <div
            role="status"
            className="mb-8 rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm text-zinc-200 flex items-center justify-between gap-4"
          >
            <span>{notice}</span>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-tech text-xs uppercase tracking-wider text-white underline underline-offset-4 shrink-0"
            >
              Open GitHub
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {projects.map((project, i) => {
            const hasLiveUrl = Boolean(project.live && project.live !== "#");
            const githubUrl =
              project.github && project.github !== "#"
                ? project.github
                : profile.github;

            return (
              <article
                key={project.id || project.title || i}
                className="project-card-reveal cinema-card rounded-[28px] p-5 sm:p-6 flex flex-col justify-between group overflow-hidden"
              >
                <div>
                  {/* Image / Architectural Preview Container */}
                  <div className="project-media-reveal relative h-64 sm:h-72 rounded-[20px] overflow-hidden border border-white/10 bg-black">
                    <ProjectPreviewFrame project={project} index={i} />

                    {/* Specular Hover Sweep */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    />
                  </div>

                  {/* Project Metadata & Narrative */}
                  <div className="mt-6 px-1">
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="font-mono-tech text-[11px] tracking-[0.24em] uppercase text-zinc-500">
                        PROJECT 0{i + 1}
                      </span>
                      {project.year && (
                        <span className="font-mono-tech text-[11px] text-zinc-500">
                          {project.year}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display font-bold text-2xl sm:text-[26px] text-white leading-snug group-hover:metallic-text transition-colors">
                      {project.title}
                    </h3>

                    <p className="text-zinc-400 mt-3 text-sm sm:text-[15px] leading-relaxed">
                      {project.description}
                    </p>

                    {Array.isArray(project.highlights) &&
                      project.highlights.length > 0 && (
                        <ul className="mt-4 space-y-1.5">
                          {project.highlights.map((h) => (
                            <li
                              key={h}
                              className="flex items-start gap-2.5 text-xs sm:text-[13px] text-zinc-300"
                            >
                              <span className="mt-1.5 h-1 w-1 rounded-full bg-white/70 shrink-0" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                    {/* Technology Stack */}
                    <div className="flex flex-wrap gap-2 mt-5">
                      {(project.stack || []).map((tech) => (
                        <span
                          key={tech}
                          className="font-mono-tech text-[11px] px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Links */}
                <div className="flex flex-wrap items-center gap-3 mt-7 pt-5 border-t border-white/[0.08] px-1">
                  <a
                    href={hasLiveUrl ? project.live : "#projects"}
                    target={hasLiveUrl ? "_blank" : undefined}
                    rel={hasLiveUrl ? "noopener noreferrer" : undefined}
                    onClick={(e) => handleLiveClick(e, project)}
                    className="btn btn-primary py-2.5 px-5 text-xs sm:text-sm"
                  >
                    Live Demo
                    <ArrowUpRight size={15} />
                  </a>

                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline py-2.5 px-5 text-xs sm:text-sm"
                  >
                    <FaGithub size={15} />
                    GitHub
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
