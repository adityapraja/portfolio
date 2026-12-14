"use client";

import { useEffect, useMemo, useRef } from "react";
import { getActiveThemePreset, THEME_EVENT_NAME } from "@/lib/theme-presets";
import { TechIcon } from "../ui/TechIcons";

interface AsteroidSeed {
  name: string;
  startXRatio: number;
  phase: number;
  speed: number;
  driftX: number;
  isAccent: boolean;
}

interface ImpactSpark {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  accent: boolean;
}

export function TechAsteroidRain({
  stack,
  active = false,
}: {
  stack: string[];
  active?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const iconRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const asteroids = useMemo<AsteroidSeed[]>(() => {
    const items = stack.slice(0, 6);
    return items.map((name, i) => ({
      name,
      startXRatio: 0.18 + ((i * 0.6180339) % 1) * 0.68,
      phase: i / Math.max(1, items.length),
      speed: 36 + (i % 3) * 11,
      driftX: -10 - (i % 2) * 5,
      isAccent: i % 2 === 0,
    }));
  }, [stack]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let planetR = 86;
    let planetCx = 0;
    let planetCy = 0;
    let surfaceTopY = 0;
    let atmoGrad: CanvasGradient | null = null;
    let rafId = 0;
    let alive = true;
    let visible = false;
    let themeColors = getActiveThemePreset();
    let last = performance.now();

    const state = asteroids.map((a) => ({
      x: 0,
      y: 0,
      progress: a.phase,
    }));
    const impacts: ImpactSpark[] = [];

    const rebuildAtmoGrad = () => {
      atmoGrad = ctx.createRadialGradient(
        planetCx,
        planetCy,
        planetR - 4,
        planetCx,
        planetCy,
        planetR + 18
      );
      atmoGrad.addColorStop(0, `rgba(${themeColors.primaryRgb}, 0.28)`);
      atmoGrad.addColorStop(0.5, `rgba(${themeColors.accentRgb}, 0.12)`);
      atmoGrad.addColorStop(1, "rgba(10, 10, 12, 0)");
    };

    const measure = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        width = 0;
        height = 0;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        return;
      }
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));

      planetR = Math.max(width * 0.65, 86);
      planetCx = width * 0.5;
      planetCy = height + planetR * 0.72;
      surfaceTopY = planetCy - planetR;
      rebuildAtmoGrad();
    };

    const drawFrame = (dt: number) => {
      if (!width || !height) return;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Subtle starfield dots
      ctx.fillStyle = "rgba(232, 244, 248, 0.22)";
      for (let s = 0; s < 14; s++) {
        const sx = (((s * 73 + 19) % 100) / 100) * width;
        const sy = (((s * 41 + 7) % 72) / 100) * height;
        ctx.fillRect(sx, sy, 1, 1);
      }

      const speedBoost = activeRef.current ? 1.3 : 1;

      // Update & draw raining asteroid trails + synced DOM tech icons
      for (let i = 0; i < asteroids.length; i++) {
        const seed = asteroids[i];
        const st = state[i];

        if (!reducedMotion) {
          const prevProg = st.progress;
          st.progress =
            (st.progress + (dt * seed.speed * speedBoost) / Math.max(90, height)) %
            1;
          if (st.progress < prevProg) {
            // Spawn impact ring right on the planet limb where it landed
            const endX = Math.max(
              14,
              Math.min(width - 14, seed.startXRatio * width + seed.driftX * 1.6)
            );
            const dx = endX - planetCx;
            const limbY =
              planetCy - Math.sqrt(Math.max(1, planetR * planetR - dx * dx));
            impacts.push({
              x: endX,
              y: limbY,
              life: 0.45,
              maxLife: 0.45,
              accent: seed.isAccent,
            });
          }
        }

        const travelStart = -18;
        const startX = seed.startXRatio * width;
        const x = startX + seed.driftX * st.progress * 1.6;
        const clampedX = Math.max(14, Math.min(width - 14, x));

        const dxP = clampedX - planetCx;
        const planetYAtX =
          planetCy - Math.sqrt(Math.max(1, planetR * planetR - dxP * dxP));
        const travelEnd = planetYAtX - 4;
        const y = travelStart + (travelEnd - travelStart) * st.progress;

        // Fade smoothly near top entry and right at impact
        const entryFade = Math.min(1, st.progress / 0.12);
        const impactFade =
          st.progress > 0.85 ? Math.max(0, (1 - st.progress) / 0.15) : 1;
        const alpha = entryFade * impactFade;

        // Meteor streak tail behind the tech icon
        const tailDx = -seed.driftX * 0.42;
        const tailDy = -24;
        const grad = ctx.createLinearGradient(
          clampedX,
          y,
          clampedX + tailDx,
          y + tailDy
        );
        const rgb = seed.isAccent ? themeColors.primaryRgb : themeColors.accentRgb;
        grad.addColorStop(0, `rgba(${rgb}, ${(0.75 * alpha).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(clampedX, y);
        ctx.lineTo(clampedX + tailDx, y + tailDy);
        ctx.stroke();

        // Sync icon DOM element
        const el = iconRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = alpha.toFixed(3);
        }
      }

      // Draw cached atmospheric glow & planet body at the bottom
      if (atmoGrad) {
        ctx.fillStyle = atmoGrad;
        ctx.beginPath();
        ctx.arc(planetCx, planetCy, planetR + 18, Math.PI, 0, false);
        ctx.fill();
      }

      // Solid dark planet surface
      ctx.fillStyle = "#0D0D11";
      ctx.beginPath();
      ctx.arc(planetCx, planetCy, planetR, Math.PI, 0, false);
      ctx.fill();

      // Subtle wireframe curve inside planet body
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(planetCx, planetCy, planetR * 0.88, Math.PI, 0, false);
      ctx.stroke();

      // Planet bright horizon rim
      ctx.strokeStyle = activeRef.current
        ? `rgba(${themeColors.primaryRgb}, 0.85)`
        : `rgba(${themeColors.primaryRgb}, 0.55)`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(planetCx, planetCy, planetR, Math.PI, 0, false);
      ctx.stroke();

      // Draw impact ripples on planet rim
      for (let i = impacts.length - 1; i >= 0; i--) {
        const imp = impacts[i];
        imp.life -= dt;
        if (imp.life <= 0) {
          impacts.splice(i, 1);
          continue;
        }
        const t = 1 - imp.life / imp.maxLife;
        const rRipple = 2 + t * 14;
        const rAlpha = (1 - t) * 0.8;
        ctx.strokeStyle = imp.accent
          ? `rgba(${themeColors.primaryRgb}, ${rAlpha.toFixed(3)})`
          : `rgba(${themeColors.accentRgb}, ${rAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(
          imp.x - rRipple / 2,
          Math.max(surfaceTopY - 6, imp.y - rRipple / 2),
          rRipple,
          rRipple * 0.55
        );
      }

      ctx.restore();
    };

    const startLoop = () => {
      if (!alive || rafId || !visible || document.hidden || !width || !height) return;
      last = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!alive || !visible || document.hidden || !width || !height) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      drawFrame(dt);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    measure();
    drawFrame(0);
    const observer = new ResizeObserver(() => {
      measure();
      drawFrame(0);
      if (visible && !reducedMotion) startLoop();
    });
    observer.observe(container);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible && !reducedMotion) startLoop();
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(container);

    const onVisibilityChange = () => {
      if (!document.hidden && !reducedMotion) startLoop();
    };
    const onThemeChange = () => {
      themeColors = getActiveThemePreset();
      rebuildAtmoGrad();
      drawFrame(0);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener(THEME_EVENT_NAME, onThemeChange);

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (!reducedMotion) {
        startLoop();
      }
    };
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener(THEME_EVENT_NAME, onThemeChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [asteroids]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden bg-[#070709]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {asteroids.map((a, idx) => (
        <div
          key={`${a.name}-${idx}`}
          ref={(el) => {
            iconRefs.current[idx] = el;
          }}
          style={{ left: 0, top: 0, willChange: "transform, opacity" }}
          className={`pointer-events-none absolute flex h-6 w-6 items-center justify-center border bg-[#0A0A0C]/95 ${
            a.isAccent
              ? "border-primary/70 text-primary"
              : "border-accent/80 text-white"
          }`}
        >
          <TechIcon name={a.name} className="h-3.5 w-3.5" />
        </div>
      ))}
    </div>
  );
}
