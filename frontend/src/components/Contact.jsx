import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import SectionTitle from "./SectionTitle";
import MagneticButton from "./cinematic/MagneticButton";
import { profile } from "../data/profile";
import Avatar from "./cinematic/Avatar";
import api from "../services/api";

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const sectionRef = useRef(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState({ type: "idle", text: "" });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".contact-reveal", {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "loading", text: "Transmitting message..." });

    try {
      await api.post("/messages", {
        name: form.name,
        email: form.email,
        subject: form.subject || "Portfolio Inquiry",
        message: form.message,
      });
      setStatus({
        type: "success",
        text: "Message sent successfully. I will get back to you soon.",
      });
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setStatus({
        type: "offline",
        text: "Could not reach the backend server right now. You can send directly via email below.",
      });
    }
  };

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    form.subject || "Portfolio Inquiry"
  )}&body=${encodeURIComponent(
    `Hi Prince,\n\n${form.message}\n\n— ${form.name} (${form.email})`
  )}`;

  const channels = [
    {
      label: "Email",
      value: profile.email,
      href: `mailto:${profile.email}`,
      icon: Mail,
      external: false,
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/prince-kumar-singh265",
      href: profile.linkedin,
      icon: FaLinkedin,
      external: true,
    },
    {
      label: "GitHub",
      value: "github.com/Princeks12",
      href: profile.github,
      icon: FaGithub,
      external: true,
    },
  ];

  return (
    <section id="contact" ref={sectionRef} className="section">
      <div className="container">
        <div className="cinema-hairline mb-16 sm:mb-20 opacity-40" />

        <SectionTitle
          index="05"
          tag="Contact"
          title="Let’s Build Something Remarkable"
          desc="Open to full-stack MERN roles, backend engineering opportunities, and collaborative digital projects."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Direct Channels */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Personal Profile Card */}
            <div className="contact-reveal cinema-card rounded-3xl p-5 sm:p-6 flex items-center gap-5">
              <Avatar size={72} glow />
              <div className="min-w-0">
                <p className="font-display font-bold text-lg text-white">
                  {profile.name}
                </p>
                <p className="font-mono-tech text-[10px] tracking-[0.24em] uppercase text-zinc-400 mt-1">
                  {profile.role}
                </p>
                <p className="inline-flex items-center gap-2 text-xs text-zinc-300 mt-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Open to opportunities
                </p>
              </div>
            </div>

            {channels.map((ch) => {
              const Icon = ch.icon;
              return (
                <a
                  key={ch.label}
                  href={ch.href}
                  target={ch.external ? "_blank" : undefined}
                  rel={ch.external ? "noopener noreferrer" : undefined}
                  className="contact-reveal cinema-card rounded-3xl p-5 sm:p-6 flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="h-12 w-12 shrink-0 rounded-2xl border border-white/15 bg-white/[0.04] flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-all duration-300">
                      <Icon size={20} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-mono-tech text-[10px] tracking-[0.26em] uppercase text-zinc-500">
                        {ch.label}
                      </p>
                      <p className="font-heading text-sm sm:text-base text-zinc-100 truncate mt-0.5">
                        {ch.value}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                  />
                </a>
              );
            })}

            {/* Quick Copy Email + Location Card */}
            <div className="contact-reveal cinema-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-zinc-400 text-sm">
                <MapPin size={16} className="text-white shrink-0" />
                <span>{profile.location}</span>
              </div>

              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center justify-center gap-2 font-mono-tech text-xs tracking-[0.18em] uppercase px-4 py-2 rounded-full border border-white/15 text-zinc-200 hover:border-white/45 hover:text-white transition-all cursor-pointer"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Email Copied" : "Copy Email"}
              </button>
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="contact-reveal cinema-card rounded-[28px] p-6 sm:p-9 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-tech text-[11px] tracking-[0.22em] uppercase text-zinc-400 mb-2"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    className="input"
                    placeholder="John Doe"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-tech text-[11px] tracking-[0.22em] uppercase text-zinc-400 mb-2"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    className="input"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono-tech text-[11px] tracking-[0.22em] uppercase text-zinc-400 mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  className="input"
                  placeholder="Project collaboration / Opportunity"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono-tech text-[11px] tracking-[0.22em] uppercase text-zinc-400 mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  className="input resize-y min-h-[140px]"
                  placeholder="Tell me about your project, team, or role..."
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <MagneticButton>
                  <button
                    type="submit"
                    disabled={status.type === "loading"}
                    className="btn btn-primary disabled:opacity-60"
                  >
                    {status.type === "loading" ? "Sending..." : "Send Message"}
                    <Send size={15} />
                  </button>
                </MagneticButton>

                <span className="font-mono-tech text-[11px] text-zinc-500">
                  Direct & confidential response
                </span>
              </div>

              {status.text && (
                <div
                  role="status"
                  className={`rounded-2xl px-4 py-3.5 text-sm border ${
                    status.type === "success"
                      ? "border-white/25 bg-white/[0.06] text-white"
                      : status.type === "offline"
                        ? "border-white/15 bg-white/[0.03] text-zinc-300"
                        : "border-white/10 bg-white/[0.02] text-zinc-400"
                  }`}
                >
                  <p>{status.text}</p>
                  {status.type === "offline" && (
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 mt-2 font-mono-tech text-xs uppercase tracking-wider text-white underline underline-offset-4"
                    >
                      Open in Mail Client <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
