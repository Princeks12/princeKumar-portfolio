import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Full-viewport 3D ambient particle nebula powered by Three.js WebGL shaders,
 * with automatic 2D Canvas fallback when WebGL is unavailable and full
 * prefers-reduced-motion support.
 */
export default function ThreeParticleField({
  mode = "ambient", // "intro" | "explode" | "portrait" | "ambient"
  className = "",
}) {
  const containerRef = useRef(null);
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 480 : 1250;

    let renderer = null;
    let frameId = null;
    let fallbackCanvas = null;
    let disposed = false;

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let isVisible = true;
    const onVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Lightweight 2D Canvas Fallback if WebGL cannot be initialized
    const initFallback2D = () => {
      fallbackCanvas = document.createElement("canvas");
      fallbackCanvas.style.width = "100%";
      fallbackCanvas.style.height = "100%";
      fallbackCanvas.style.display = "block";
      container.appendChild(fallbackCanvas);
      const ctx = fallbackCanvas.getContext("2d");
      if (!ctx) return () => {};

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const resize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        fallbackCanvas.width = Math.floor(w * dpr);
        fallbackCanvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize);

      const count = isMobile ? 90 : 180;
      const dots = Array.from({ length: count }, () => ({
        x: Math.random() * (container.clientWidth || window.innerWidth),
        y: Math.random() * (container.clientHeight || window.innerHeight),
        r: Math.random() * 1.4 + 0.4,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        a: Math.random() * 0.45 + 0.15,
      }));

      const render = () => {
        if (disposed) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          if (!reducedMotion) {
            d.x += d.vx;
            d.y += d.vy;
            if (d.x < 0) d.x = w;
            if (d.x > w) d.x = 0;
            if (d.y < 0) d.y = h;
            if (d.y > h) d.y = 0;
          }
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(235, 238, 245, ${d.a})`;
          ctx.fill();
        }
        if (!reducedMotion) {
          frameId = requestAnimationFrame(render);
        }
      };

      render();
      return () => {
        window.removeEventListener("resize", resize);
        if (fallbackCanvas && fallbackCanvas.parentNode) {
          fallbackCanvas.parentNode.removeChild(fallbackCanvas);
        }
      };
    };

    let cleanupFallback = null;
    let cleanupWebGL = null;

    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");

      if (!gl) {
        cleanupFallback = initFallback2D();
      } else {
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 120);
        camera.position.z = 26;

        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: false,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        const positions = new Float32Array(particleCount * 3);
        const seeds = new Float32Array(particleCount * 3);
        const scales = new Float32Array(particleCount);
        const alphas = new Float32Array(particleCount);

        for (let i = 0; i < particleCount; i++) {
          const i3 = i * 3;
          // Distribute in a wide atmospheric cylinder/sphere around center
          const radius = 3.5 + Math.pow(Math.random(), 0.7) * 28;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);

          positions[i3] = radius * Math.sin(phi) * Math.cos(theta) * 1.45;
          positions[i3 + 1] = radius * Math.cos(phi) * 0.95;
          positions[i3 + 2] = (Math.random() - 0.5) * 32;

          seeds[i3] = Math.random() * Math.PI * 2;
          seeds[i3 + 1] = 0.25 + Math.random() * 0.9;
          seeds[i3 + 2] = Math.random();

          scales[i] = Math.random() * 2.1 + 0.55;
          alphas[i] = Math.random() * 0.55 + 0.18;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3)
        );
        geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
        geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
        geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

        const uniforms = {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
          uBurst: { value: 0 },
          uSwirl: { value: 0.4 },
          uMouse: { value: new THREE.Vector2(0, 0) },
        };

        const material = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms,
          vertexShader: `
            attribute vec3 aSeed;
            attribute float aScale;
            attribute float aAlpha;

            uniform float uTime;
            uniform float uPixelRatio;
            uniform float uBurst;
            uniform float uSwirl;
            uniform vec2 uMouse;

            varying float vAlpha;

            void main() {
              vec3 pos = position;

              // Gentle orbital swirl around focal center
              float angle = uTime * 0.14 * aSeed.y * uSwirl + aSeed.x * 0.15;
              float c = cos(angle);
              float s = sin(angle);
              pos.xz = mat2(c, -s, s, c) * pos.xz;

              // Organic floating micro-turbulence
              pos.y += sin(uTime * 0.55 * aSeed.y + aSeed.x) * 0.55;
              pos.x += cos(uTime * 0.42 * aSeed.y + aSeed.x) * 0.45;

              // Shockwave burst expansion
              vec3 radialDir = normalize(pos + vec3(0.0001));
              pos += radialDir * (uBurst * (8.0 + aSeed.z * 14.0));

              // Subtle cursor parallax depth shift
              pos.x += uMouse.x * (0.9 + aSeed.z * 1.4);
              pos.y += uMouse.y * (0.7 + aSeed.z * 1.1);

              vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
              gl_Position = projectionMatrix * mvPosition;

              float size = aScale * uPixelRatio * (110.0 / max(-mvPosition.z, 6.0));
              gl_PointSize = clamp(size, 1.0, 14.0);

              float twinkle = 0.72 + 0.28 * sin(uTime * 1.9 * aSeed.y + aSeed.x * 4.0);
              vAlpha = aAlpha * twinkle * smoothstep(55.0, 8.0, -mvPosition.z);
            }
          `,
          fragmentShader: `
            varying float vAlpha;

            void main() {
              float d = length(gl_PointCoord - vec2(0.5));
              if (d > 0.5) discard;
              float core = exp(-d * d * 22.0);
              float halo = smoothstep(0.5, 0.0, d) * 0.35;
              float intensity = core + halo;
              vec3 silver = mix(vec3(0.76, 0.79, 0.86), vec3(1.0, 1.0, 1.0), core);
              gl_FragColor = vec4(silver, intensity * vAlpha);
            }
          `,
        });

        const points = new THREE.Points(geometry, material);
        scene.add(points);

        const onResize = () => {
          if (!container || !renderer) return;
          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || window.innerHeight;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          const pr = Math.min(window.devicePixelRatio || 1, 2);
          renderer.setPixelRatio(pr);
          renderer.setSize(w, h);
          uniforms.uPixelRatio.value = pr;
        };
        window.addEventListener("resize", onResize);

        const clock = new THREE.Clock();
        let currentBurst = 0;
        let currentSwirl = 0.45;

        const animate = () => {
          if (disposed) return;
          if (isVisible) {
            const elapsed = clock.getElapsedTime();
            const currentMode = modeRef.current;

            const targetBurst = currentMode === "explode" ? 1.0 : 0.0;
            const targetSwirl =
              currentMode === "intro"
                ? 1.55
                : currentMode === "explode"
                  ? 2.2
                  : currentMode === "portrait"
                    ? 0.75
                    : 0.32;

            currentBurst += (targetBurst - currentBurst) * 0.075;
            currentSwirl += (targetSwirl - currentSwirl) * 0.05;

            pointer.x += (pointer.targetX - pointer.x) * 0.05;
            pointer.y += (pointer.targetY - pointer.y) * 0.05;

            uniforms.uTime.value = reducedMotion ? 0 : elapsed;
            uniforms.uBurst.value = reducedMotion ? 0 : currentBurst;
            uniforms.uSwirl.value = reducedMotion ? 0 : currentSwirl;
            uniforms.uMouse.value.set(pointer.x, pointer.y);

            camera.position.x = pointer.x * 1.1;
            camera.position.y = pointer.y * 0.75;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
          }

          if (!reducedMotion) {
            frameId = requestAnimationFrame(animate);
          }
        };

        animate();

        cleanupWebGL = () => {
          window.removeEventListener("resize", onResize);
          geometry.dispose();
          material.dispose();
          if (renderer) {
            renderer.dispose();
            if (renderer.domElement && renderer.domElement.parentNode) {
              renderer.domElement.parentNode.removeChild(renderer.domElement);
            }
          }
        };
      }
    } catch {
      cleanupFallback = initFallback2D();
    }

    return () => {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      if (cleanupWebGL) cleanupWebGL();
      if (cleanupFallback) cleanupFallback();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
