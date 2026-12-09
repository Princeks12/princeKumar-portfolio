import { RotateCcw } from "lucide-react";
import { profile } from "../data/profile";
import Avatar from "./cinematic/Avatar";

export default function Footer({ onReplayIntro }) {
  const scrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-white/[0.08] py-12 bg-black">
      <div className="container flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
          <Avatar size={48} glow />
          <div>
          <a
            href="#home"
            onClick={scrollToTop}
            className="font-display font-bold text-sm tracking-[0.24em] uppercase metallic-text"
          >
            {profile.name}
          </a>
          <p className="font-mono-tech text-[11px] text-zinc-500 mt-1.5">
            © {new Date().getFullYear()} {profile.name} — {profile.role}
          </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 font-mono-tech text-[11px] tracking-[0.2em] uppercase text-zinc-400">
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            GitHub
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="hover:text-white transition-colors"
          >
            Email
          </a>
          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw size={12} />
              Replay Intro
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
