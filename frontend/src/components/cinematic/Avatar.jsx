import profileImg from "../../assets/prince.png";
import { profile } from "../../data/profile";

/**
 * Reusable circular profile photo with a subtle silver ring + glow.
 */
export default function Avatar({ size = 40, className = "", ring = true, glow = false }) {
  return (
    <span
      className={`relative inline-block shrink-0 rounded-full overflow-hidden bg-zinc-900 ${
        ring ? "ring-1 ring-white/30" : ""
      } ${glow ? "shadow-[0_0_24px_rgba(255,255,255,0.22)]" : ""} ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={profileImg}
        alt={profile.name}
        decoding="async"
        className="w-full h-full object-cover object-top"
      />
    </span>
  );
}
