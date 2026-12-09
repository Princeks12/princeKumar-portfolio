import { useEffect, useState } from "react";
import { Menu, X, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { profile } from "../data/profile";
import Avatar from "./cinematic/Avatar";

const NAV_LINKS = [
  { label: "HOME", href: "#home", id: "home" },
  { label: "ABOUT", href: "#about", id: "about" },
  { label: "SKILLS", href: "#skills", id: "skills" },
  { label: "PROJECTS", href: "#projects", id: "projects" },
  { label: "EXPERIENCE", href: "#experience", id: "experience" },
  { label: "CONTACT", href: "#contact", id: "contact" },
];

export default function Navbar({ ready = true }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let rafId = null;

    const updateActive = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      let current = "home";
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= scrollPos) {
          current = link.id;
        }
      }
      setActiveId(current);
      rafId = null;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [ready]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setOpen(false);
    const id = href.replace("#", "");
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: -24, opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
    >
      <div
        className={`transition-all duration-500 ${
          scrolled
            ? "bg-black/78 backdrop-blur-xl border-b border-white/[0.08]"
            : "bg-gradient-to-b from-black/80 via-black/35 to-transparent border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="container h-20 flex items-center justify-between gap-4"
        >
          {/* Logo */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "#home")}
            className="group inline-flex items-center gap-2.5 shrink-0"
          >
            <Avatar
              size={34}
              glow
              className="transition-transform duration-300 group-hover:scale-110"
            />
            <span className="font-display font-bold text-xs sm:text-sm tracking-[0.24em] uppercase metallic-text">
              PRINCE KUMAR SINGH
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`relative font-mono-tech text-[11px] tracking-[0.22em] uppercase py-2 transition-colors duration-300 ${
                    isActive
                      ? "text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent transition-all duration-300 ${
                      isActive
                        ? "opacity-100 scale-x-100"
                        : "opacity-0 scale-x-0"
                    }`}
                  />
                </a>
              );
            })}
          </div>

          {/* Right Utility Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-zinc-300 hover:text-white border border-white/15 hover:border-white/45 px-4 py-2 rounded-full transition-all duration-300"
            >
              Resume
            </a>
            <Link
              to="/admin/login"
              aria-label="Admin Portal"
              title="Admin Portal"
              className="p-2 rounded-full border border-white/10 text-zinc-500 hover:text-white hover:border-white/30 transition-all duration-300"
            >
              <Shield size={15} />
            </Link>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden p-2.5 rounded-full border border-white/15 text-white bg-white/[0.03] hover:border-white/40 transition-colors cursor-pointer"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </div>

      {/* Full-Screen Touch-Friendly Mobile Menu Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden fixed inset-0 top-20 z-40 bg-black/95 backdrop-blur-2xl border-t border-white/10 flex flex-col justify-between p-7 overflow-y-auto"
          >
            <div className="flex items-center gap-4 pb-5 border-b border-white/[0.07]">
              <Avatar size={56} glow />
              <div>
                <p className="font-display font-bold text-base tracking-[0.1em] uppercase metallic-text">
                  {profile.name}
                </p>
                <p className="font-mono-tech text-[10px] tracking-[0.24em] uppercase text-zinc-500 mt-1">
                  {profile.role}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 mt-2">
              {NAV_LINKS.map((link, idx) => (
                <motion.a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex items-center justify-between py-4 border-b border-white/[0.07] font-display text-2xl tracking-[0.14em] uppercase ${
                    activeId === link.id ? "metallic-text" : "text-zinc-400"
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="font-mono-tech text-xs text-zinc-600">
                    0{idx + 1}
                  </span>
                </motion.a>
              ))}
            </div>

            <div className="pt-8 pb-4 flex flex-col gap-3">
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary w-full justify-center"
              >
                Download Resume
              </a>
              <div className="flex items-center justify-between pt-3 text-xs font-mono-tech text-zinc-500">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GITHUB
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LINKEDIN
                </a>
                <Link
                  to="/admin/login"
                  onClick={() => setOpen(false)}
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  <Shield size={13} /> ADMIN
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
