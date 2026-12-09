import { useEffect, useRef, useState } from "react";

/**
 * Interactive Particle Portrait Renderer (Canvas 2D high-DPI particle simulation)
 *
 * Samples the profile image on an offscreen canvas using:
 * 1) Corner-calibrated BFS flood-fill background knockout (removes light studio walls cleanly)
 * 2) Sobel gradient edge enhancement (locks crisp silver particles onto eyes, brows, nose, lips, hair & collar)
 * 3) Sculptural silver-chrome luminance mapping on pure #000000 canvas
 *
 * Supports programmatic phases:
 * - "orbit": particles orbit softly as a glowing dust ring
 * - "explode": high-energy radial particle burst
 * - "portrait": thousands of particles swirl & reconstruct the portrait with spring physics
 */
export default function ParticlePortraitCanvas({
  imageSrc,
  phase = "portrait",
  interactive = true,
  paused = false,
  disperseTrigger = 0,
  className = "",
  showAura = true,
}) {
  const canvasRef = useRef(null);
  const phaseRef = useRef(phase);
  const interactiveRef = useRef(interactive);
  const pausedRef = useRef(paused);
  const particlesRef = useRef([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    interactiveRef.current = interactive;
  }, [interactive]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Trigger an outward explosion velocity impulse whenever phase switches to "explode" or disperseTrigger increments
  useEffect(() => {
    const particles = particlesRef.current;
    if (!particles.length) return;

    if (phase === "explode" || disperseTrigger > 0) {
      const canvas = canvasRef.current;
      const cx = (canvas?.clientWidth || 420) * 0.5;
      const cy = (canvas?.clientHeight || 420) * 0.5;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - cx + (Math.random() - 0.5) * 30;
        const dy = p.y - cy + (Math.random() - 0.5) * 30;
        const dist = Math.hypot(dx, dy) || 1;
        const force = (phase === "explode" ? 13 : 9.5) + Math.random() * 11;
        p.vx += (dx / dist) * force + (Math.random() - 0.5) * 5;
        p.vy += (dy / dist) * force + (Math.random() - 0.5) * 5;
      }
    }
  }, [phase, disperseTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let disposed = false;
    let rafId = null;
    let isVisible = true;

    const pointer = { x: -9999, y: -9999, active: false };
    let width = canvas.clientWidth || 440;
    let height = canvas.clientHeight || 440;

    const resizeCanvas = () => {
      if (!canvas) return;
      width = canvas.clientWidth || 440;
      height = canvas.clientHeight || 440;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Recompute target positions proportionally when resized
      const particles = particlesRef.current;
      if (particles.length) {
        const scale = Math.min(width, height) * 0.88;
        const offsetX = (width - scale) * 0.5;
        const offsetY = (height - scale) * 0.52;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.tx = offsetX + p.nx * scale;
          p.ty = offsetY + p.ny * scale;
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const onPointerMove = (e) => {
      if (!interactiveRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= -40 && x <= rect.width + 40 && y >= -40 && y <= rect.height + 40) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", resizeCanvas);

    // Load portrait image and extract edge-enhanced foreground particles
    const img = new Image();
    img.crossOrigin = "anonymous";

    const buildParticlesFromImage = (loadedImg) => {
      const isMobile = window.innerWidth < 768;
      const sampleRes = isMobile ? 118 : 168;

      const off = document.createElement("canvas");
      off.width = sampleRes;
      off.height = sampleRes;
      const offCtx = off.getContext("2d", { willReadFrequently: true });
      if (!offCtx) return [];

      // Center-crop square covering portrait
      const iw = loadedImg.naturalWidth || loadedImg.width;
      const ih = loadedImg.naturalHeight || loadedImg.height;
      const minSide = Math.min(iw, ih);
      const sx = (iw - minSide) * 0.5;
      const sy = Math.max(0, (ih - minSide) * 0.22);

      offCtx.drawImage(loadedImg, sx, sy, minSide, minSide, 0, 0, sampleRes, sampleRes);
      const { data } = offCtx.getImageData(0, 0, sampleRes, sampleRes);

      // 1) Sample studio wall background color from top-left and top-right corners
      let bgR = 0;
      let bgG = 0;
      let bgB = 0;
      let bgSamples = 0;
      const patch = 10;
      for (let y = 0; y < patch; y++) {
        for (let x = 0; x < patch; x++) {
          const idx1 = (y * sampleRes + x) * 4;
          const idx2 = (y * sampleRes + (sampleRes - 1 - x)) * 4;
          bgR += data[idx1] + data[idx2];
          bgG += data[idx1 + 1] + data[idx2 + 1];
          bgB += data[idx1 + 2] + data[idx2 + 2];
          bgSamples += 2;
        }
      }
      bgR /= bgSamples;
      bgG /= bgSamples;
      bgB /= bgSamples;

      // 2) Flood-fill background mask from top, left, and right borders
      const total = sampleRes * sampleRes;
      const isBg = new Uint8Array(total);
      const visited = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;

      const colorDistToWall = (idx) => {
        const p = idx * 4;
        const dr = data[p] - bgR;
        const dg = data[p + 1] - bgG;
        const db = data[p + 2] - bgB;
        return Math.sqrt(dr * dr + dg * dg + db * db);
      };

      const trySeed = (x, y) => {
        const idx = y * sampleRes + x;
        if (visited[idx]) return;
        if (colorDistToWall(idx) < 42) {
          visited[idx] = 1;
          isBg[idx] = 1;
          queue[tail++] = idx;
        }
      };

      for (let x = 0; x < sampleRes; x++) trySeed(x, 0);
      for (let y = 0; y < Math.floor(sampleRes * 0.72); y++) {
        trySeed(0, y);
        trySeed(sampleRes - 1, y);
      }

      while (head < tail) {
        const curr = queue[head++];
        const cx = curr % sampleRes;
        const cy = (curr - cx) / sampleRes;
        const p0 = curr * 4;

        const neighbors = [
          cx > 0 ? curr - 1 : -1,
          cx < sampleRes - 1 ? curr + 1 : -1,
          cy > 0 ? curr - sampleRes : -1,
          cy < sampleRes - 1 ? curr + sampleRes : -1,
        ];

        for (let n = 0; n < 4; n++) {
          const next = neighbors[n];
          if (next < 0 || visited[next]) continue;
          const distWall = colorDistToWall(next);
          const p1 = next * 4;
          const stepDiff =
            Math.abs(data[p1] - data[p0]) +
            Math.abs(data[p1 + 1] - data[p0 + 1]) +
            Math.abs(data[p1 + 2] - data[p0 + 2]);

          // Keep background fill bounded tightly to the studio wall so white shirt stays intact
          const ny = Math.floor(next / sampleRes) / sampleRes;
          const threshold = ny > 0.62 ? 27 : 39;

          if (distWall < threshold && stepDiff < 48) {
            visited[next] = 1;
            isBg[next] = 1;
            queue[tail++] = next;
          }
        }
      }

      // 3) Compute grayscale luminance & Sobel edge magnitude
      const lum = new Float32Array(total);
      for (let i = 0; i < total; i++) {
        const p = i * 4;
        lum[i] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
      }

      const edges = new Float32Array(total);
      for (let y = 1; y < sampleRes - 1; y++) {
        for (let x = 1; x < sampleRes - 1; x++) {
          const i = y * sampleRes + x;
          const gx =
            -lum[i - sampleRes - 1] +
            lum[i - sampleRes + 1] -
            2 * lum[i - 1] +
            2 * lum[i + 1] -
            lum[i + sampleRes - 1] +
            lum[i + sampleRes + 1];
          const gy =
            -lum[i - sampleRes - 1] -
            2 * lum[i - sampleRes] -
            lum[i - sampleRes + 1] +
            lum[i + sampleRes - 1] +
            2 * lum[i + sampleRes] +
            lum[i + sampleRes + 1];
          edges[i] = Math.min(1, Math.hypot(gx, gy) * 1.45);
        }
      }

      // 4) Build sculpted metallic silver particles from foreground pixels
      resizeCanvas();
      const scale = Math.min(width, height) * 0.88;
      const offsetX = (width - scale) * 0.5;
      const offsetY = (height - scale) * 0.52;
      const step = isMobile ? 2 : 2;
      const built = [];

      for (let y = 2; y < sampleRes - 2; y += step) {
        for (let x = 2; x < sampleRes - 2; x += step) {
          const idx = y * sampleRes + x;
          if (isBg[idx]) continue;

          const nx = x / sampleRes;
          const ny = y / sampleRes;

          // Smooth bottom fade into obsidian void so shoulders dissolve cinematically
          const bottomFade = ny > 0.78 ? Math.max(0, 1 - (ny - 0.78) / 0.22) : 1;
          if (bottomFade < 0.08) continue;

          const l = lum[idx];
          const e = edges[idx];

          // Detect silhouette rim (neighbor is background)
          const isRim =
            isBg[idx - 1] ||
            isBg[idx + 1] ||
            isBg[idx - sampleRes] ||
            isBg[idx + sampleRes];

          // Skip overly dense flat low-contrast areas selectively to sculpt depth
          const isShirtArea = ny > 0.63 && l > 0.72;
          if (isShirtArea && e < 0.14 && (x + y) % 4 !== 0) continue;

          // Silver sculptural brightness:
          // - Facial highlights & crisp edges glow pure bright silver-white
          // - Dark hair keeps subtle metallic gunmetal-silver presence + brighter rim
          const sculptedBrightness = Math.min(
            1,
            (isRim ? 0.88 : 0.22 + Math.pow(l, 0.85) * 0.62 + e * 0.55) * bottomFade
          );

          const jitterX = (Math.random() - 0.5) * 0.0045;
          const jitterY = (Math.random() - 0.5) * 0.0045;
          const finalNx = nx + jitterX;
          const finalNy = ny + jitterY;
          const tx = offsetX + finalNx * scale;
          const ty = offsetY + finalNy * scale;

          // Start scattered in an orbital sphere around the center
          const angle = Math.random() * Math.PI * 2;
          const startRadius = (0.35 + Math.random() * 0.85) * Math.max(width, height) * 0.55;
          const startX =
            phaseRef.current === "portrait" && reducedMotion
              ? tx
              : width * 0.5 + Math.cos(angle) * startRadius;
          const startY =
            phaseRef.current === "portrait" && reducedMotion
              ? ty
              : height * 0.5 + Math.sin(angle) * startRadius;

          const size =
            isRim || e > 0.35
              ? (isMobile ? 1.45 : 1.75)
              : (isMobile ? 0.9 : 1.05) + sculptedBrightness * (isMobile ? 0.65 : 0.85);

          // Cool silver / platinum tint variation
          const shade = Math.round(175 + sculptedBrightness * 80);
          const blueTint = Math.min(255, shade + 10);

          built.push({
            x: startX,
            y: startY,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            nx: finalNx,
            ny: finalNy,
            tx,
            ty,
            size,
            alpha: Math.min(0.96, (0.28 + sculptedBrightness * 0.72) * bottomFade),
            color: `rgb(${shade}, ${shade + 3}, ${blueTint})`,
            seed: Math.random() * Math.PI * 2,
            orbitAngle: angle,
            orbitRadius: 0.14 + Math.random() * 0.32,
            orbitSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.008 + Math.random() * 0.015),
            ease: 0.048 + Math.random() * 0.042,
          });
        }
      }

      return built;
    };

    const startLoop = () => {
      let time = 0;

      const drawFrame = () => {
        if (disposed) return;

        if (isVisible && !pausedRef.current) {
          time += 0.016;
          ctx.clearRect(0, 0, width, height);

          const particles = particlesRef.current;
          const currentPhase = phaseRef.current;
          const cx = width * 0.5;
          const cy = height * 0.5;
          const minDim = Math.min(width, height);
          const interactRadius = Math.min(115, minDim * 0.26);
          const interactRadiusSq = interactRadius * interactRadius;

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            if (!reducedMotion) {
              if (currentPhase === "orbit") {
                p.orbitAngle += p.orbitSpeed;
                const ox = cx + Math.cos(p.orbitAngle) * (minDim * p.orbitRadius * 1.15);
                const oy = cy + Math.sin(p.orbitAngle) * (minDim * p.orbitRadius * 0.52);
                p.vx += (ox - p.x) * 0.035;
                p.vy += (oy - p.y) * 0.035;
                p.vx *= 0.86;
                p.vy *= 0.86;
                p.x += p.vx;
                p.y += p.vy;
              } else if (currentPhase === "explode") {
                // High-energy outward drift with subtle turbulence
                p.vx *= 0.965;
                p.vy *= 0.965;
                p.x += p.vx + Math.cos(time * 2 + p.seed) * 0.25;
                p.y += p.vy + Math.sin(time * 2 + p.seed) * 0.25;
              } else {
                // "portrait": Spring-damped reconstruction + delicate breathing shimmer
                const breathX = Math.cos(time * 0.9 + p.seed) * 0.55;
                const breathY = Math.sin(time * 1.1 + p.seed) * 0.55;
                const dxTarget = p.tx + breathX - p.x;
                const dyTarget = p.ty + breathY - p.y;

                p.vx += dxTarget * p.ease;
                p.vy += dyTarget * p.ease;

                // Cursor repulsion + gentle magnetic swirl
                if (pointer.active && interactiveRef.current) {
                  const mx = p.x - pointer.x;
                  const my = p.y - pointer.y;
                  const distSq = mx * mx + my * my;
                  if (distSq < interactRadiusSq && distSq > 1) {
                    const dist = Math.sqrt(distSq);
                    const force = (1 - dist / interactRadius) * 4.4;
                    const nxDir = mx / dist;
                    const nyDir = my / dist;
                    // Radial push + slight tangential swirl
                    p.vx += (nxDir - nyDir * 0.28) * force;
                    p.vy += (nyDir + nxDir * 0.28) * force;
                  }
                }

                p.vx *= 0.81;
                p.vy *= 0.81;
                p.x += p.vx;
                p.y += p.vy;
              }
            } else {
              p.x = p.tx;
              p.y = p.ty;
            }

            const twinkle = reducedMotion
              ? 1
              : 0.84 + 0.16 * Math.sin(time * 2.4 + p.seed * 3);
            ctx.globalAlpha = p.alpha * twinkle;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }

          ctx.globalAlpha = 1;
        }

        if (!reducedMotion) {
          rafId = requestAnimationFrame(drawFrame);
        }
      };

      drawFrame();
    };

    img.onload = () => {
      if (disposed) return;
      particlesRef.current = buildParticlesFromImage(img);
      setIsReady(true);
      startLoop();
    };

    img.src = imageSrc;

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [imageSrc]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      {showAura && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[12%] rounded-full silver-radial-glow blur-2xl opacity-75 transition-opacity duration-1000"
          style={{ opacity: isReady ? 0.85 : 0 }}
        />
      )}
      <canvas
        ref={canvasRef}
        className="relative z-10 w-full h-full block cursor-crosshair touch-pan-y"
        aria-label="Interactive particle portrait of Prince Kumar Singh"
      />
    </div>
  );
}
