"use client";

import React, { useEffect, useRef } from "react";
import { getActiveThemePreset, THEME_EVENT_NAME } from "@/lib/theme-presets";
import { TechIcon } from "../ui/TechIcons";
import type { AsteroidOrigin } from "./TechHalfGlobe";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  tone: 0 | 1 | 2;
}

interface GlobeAsteroidBridgeProps {
  iconName: string;
  originRef: React.MutableRefObject<AsteroidOrigin | null>;
  targetId: string;
  onDockedChange: (docked: boolean) => void;
}

function quadPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  t: number
) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

function quadTangent(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  t: number
) {
  const mt = 1 - t;
  return {
    dx: 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
    dy: 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
  };
}

export function GlobeAsteroidBridge({
  iconName,
  originRef,
  targetId,
  onDockedChange,
}: GlobeAsteroidBridgeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spriteRef = useRef<HTMLDivElement | null>(null);
  const iconWrapRef = useRef<HTMLSpanElement | null>(null);
  const dockedRef = useRef(false);
  const onDockedRef = useRef(onDockedChange);

  useEffect(() => {
    onDockedRef.current = onDockedChange;
  }, [onDockedChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const sprite = spriteRef.current;
    const iconWrap = iconWrapRef.current;
    if (!canvas || !sprite || !iconWrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    const setDocked = (next: boolean) => {
      if (dockedRef.current === next) return;
      dockedRef.current = next;
      onDockedRef.current(next);
    };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let themeColors = getActiveThemePreset();

    let targetFlight = 0;
    let flight = 0;
    let prevFlight = 0;
    let impactProgress = 0; // > 0 when playing shockwave ring after landing
    let impactX = 0;
    let impactY = 0;
    let impactW = 18;
    let impactH = 28;
    const sparks: Spark[] = [];

    let rafId = 0;
    let last = performance.now();
    let alive = true;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    const computeScrollTarget = () => {
      if (reducedMotion) return 1;
      const span = Math.max(240, window.innerHeight * 0.55);
      const blast = Math.min(1, Math.max(0, (window.scrollY - 36) / span));
      if (blast <= 0.025) return 0;
      return Math.min(1, (blast - 0.025) / 0.975);
    };

    const spawnTrailSpark = (x: number, y: number, vx: number, vy: number) => {
      if (sparks.length >= 36) sparks.shift();
      const angle = Math.atan2(vy, vx) + Math.PI + (Math.random() - 0.5) * 0.9;
      const speed = 28 + Math.random() * 68;
      sparks.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.26 + Math.random() * 0.22,
        size: Math.random() > 0.5 ? 3 : 2,
        tone: Math.random() > 0.35 ? 0 : Math.random() > 0.5 ? 1 : 2,
      });
    };

    const spawnImpactBurst = (x: number, y: number) => {
      for (let i = 0; i < 14; i++) {
        if (sparks.length >= 44) sparks.shift();
        const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
        const speed = 55 + Math.random() * 110;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.34 + Math.random() * 0.24,
          size: i % 3 === 0 ? 3.5 : 2.5,
          tone: i % 4 === 0 ? 2 : i % 2 === 0 ? 0 : 1,
        });
      }
    };

    const getEndpoints = () => {
      const origin = originRef.current;
      const p0 = origin
        ? {
            x: origin.x,
            y: origin.docY - window.scrollY,
            size: Math.max(24, origin.size),
          }
        : { x: width * 0.5, y: Math.max(40, height * 0.28), size: 36 };

      const targetEl = document.getElementById(targetId);
      let p2 = { x: width * 0.58, y: height * 0.6, w: 18, h: 28 };
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          p2 = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            w: Math.max(10, rect.width),
            h: Math.max(16, rect.height),
          };
        }
      }

      const dx = p2.x - p0.x;
      const dy = p2.y - p0.y;
      const sweepDir = p0.x <= width * 0.52 ? 1 : -1;
      const arcOffset = Math.min(200, Math.max(85, Math.hypot(dx, dy) * 0.32));
      const p1 = {
        x: Math.max(36, Math.min(width - 36, (p0.x + p2.x) * 0.5 + sweepDir * arcOffset)),
        y: (p0.y + p2.y) * 0.5 - Math.min(84, Math.abs(dy) * 0.14),
      };

      return { p0, p1, p2 };
    };

    const startLoop = () => {
      if (!alive || rafId || document.hidden) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    };

    const frame = (now: number) => {
      rafId = 0;
      if (!alive || document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (reducedMotion) {
        setDocked(true);
        sprite.style.opacity = "0";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        return;
      }

      const prev = prevFlight;
      const origin = originRef.current;
      if (origin) {
        const syncedTarget =
          origin.targetBlast <= 0.025
            ? 0
            : Math.min(1, (origin.targetBlast - 0.025) / 0.975);
        const syncedFlight =
          origin.blast <= 0.025
            ? 0
            : Math.min(1, (origin.blast - 0.025) / 0.975);
        targetFlight = syncedTarget;
        flight = syncedFlight;
      } else {
        flight += (targetFlight - flight) * Math.min(1, dt * 11);
        if (Math.abs(targetFlight - flight) < 0.001) {
          flight = targetFlight;
        }
      }
      prevFlight = flight;

      const { p0, p1, p2 } = getEndpoints();
      const landed = flight >= 0.992 && targetFlight >= 0.985;
      const atRestOnGlobe = flight <= 0 && targetFlight <= 0;

      if (landed) {
        if (!dockedRef.current && prev < 0.992) {
          impactProgress = 0.001;
          impactX = p2.x;
          impactY = p2.y;
          impactW = p2.w;
          impactH = p2.h;
          spawnImpactBurst(p2.x, p2.y);
        }
        setDocked(true);
      } else {
        if (targetFlight < 0.96) {
          setDocked(false);
        }
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const inTransit = !landed && !atRestOnGlobe;
      if (inTransit) {
        const u = flight < 0.5 ? 2 * flight * flight : 1 - Math.pow(-2 * flight + 2, 2) / 2;
        const head = quadPoint(p0, p1, p2, u);
        const tangent = quadTangent(p0, p1, p2, u);
        const headingDeg = (Math.atan2(tangent.dy, tangent.dx) * 180) / Math.PI;
        const bankDeg = Math.sin(Math.PI * u) * Math.max(-24, Math.min(24, headingDeg * 0.2));

        const midSurge = Math.sin(Math.PI * u);
        const baseSquare = p0.size * (1 - u) + Math.max(p2.w, p2.h) * u + midSurge * 10;

        // Morph from glowing Docker badge into solid primary terminal cursor block on approach
        const morphRaw = u <= 0.72 ? 0 : Math.min(1, (u - 0.72) / 0.28);
        const morph = morphRaw * morphRaw * (3 - 2 * morphRaw);
        const spriteW = baseSquare * (1 - morph) + p2.w * morph;
        const spriteH = baseSquare * (1 - morph) + p2.h * morph;

        // Glowing comet / asteroid coma behind head
        const glowRadius = baseSquare * (1.3 + midSurge * 0.9);
        const coma = ctx.createRadialGradient(
          head.x,
          head.y,
          2,
          head.x,
          head.y,
          glowRadius
        );
        coma.addColorStop(0, `rgba(255, 255, 255, ${(0.55 + midSurge * 0.25).toFixed(3)})`);
        coma.addColorStop(0.28, `rgba(${themeColors.primaryRgb}, ${(0.55 + midSurge * 0.2).toFixed(3)})`);
        coma.addColorStop(0.65, `rgba(${themeColors.accentRgb}, 0.18)`);
        coma.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = coma;
        ctx.beginPath();
        ctx.arc(head.x, head.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Tapered asteroid tail along recent curve arc
        const tailSpan = Math.min(0.28, 0.08 + midSurge * 0.22);
        const tailStart = Math.max(0, u - tailSpan);
        const steps = 18;
        for (let s = 0; s < steps; s++) {
          const tA = tailStart + ((u - tailStart) * s) / steps;
          const tB = tailStart + ((u - tailStart) * (s + 1)) / steps;
          const ptA = quadPoint(p0, p1, p2, tA);
          const ptB = quadPoint(p0, p1, p2, tB);
          const segRatio = (s + 1) / steps;

          // Outer violet/orange aura trail
          ctx.strokeStyle =
            segRatio > 0.72
              ? `rgba(255, 255, 255, ${(segRatio * 0.85).toFixed(3)})`
              : segRatio > 0.3
                ? `rgba(${themeColors.primaryRgb}, ${(segRatio * 0.75).toFixed(3)})`
                : `rgba(${themeColors.accentRgb}, ${(segRatio * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1.5 + segRatio * 5.5;
          ctx.beginPath();
          ctx.moveTo(ptA.x, ptA.y);
          ctx.lineTo(ptB.x, ptB.y);
          ctx.stroke();
        }

        // Shed ember sparks when moving smoothly
        const velocity = Math.abs(flight - prev) / dt;
        if (velocity > 0.08 && Math.random() < 0.75) {
          spawnTrailSpark(head.x, head.y, tangent.dx, tangent.dy);
        }

        sprite.style.width = `${spriteW.toFixed(1)}px`;
        sprite.style.height = `${spriteH.toFixed(1)}px`;
        sprite.style.transform = `translate3d(${(head.x - spriteW / 2).toFixed(1)}px, ${(head.y - spriteH / 2).toFixed(1)}px, 0) rotate(${(bankDeg * (1 - morph)).toFixed(1)}deg)`;
        sprite.style.backgroundColor = `rgba(${themeColors.primaryRgb}, ${morph.toFixed(3)})`;
        sprite.style.opacity = "1";
        sprite.style.boxShadow = `0 0 ${(18 + midSurge * 18).toFixed(0)}px rgba(${themeColors.primaryRgb}, 0.78), 0 0 ${(32 + midSurge * 22).toFixed(0)}px rgba(${themeColors.accentRgb}, ${(0.42 * (1 - morph * 0.6)).toFixed(3)})`;

        iconWrap.style.opacity = (1 - morph).toFixed(3);
        iconWrap.style.transform = `scale(${(1 - 0.35 * morph).toFixed(3)})`;
      } else {
        sprite.style.opacity = "0";
      }

      // Update & draw landing shockwave ring
      if (impactProgress > 0) {
        impactProgress += dt * 2.4;
        if (impactProgress >= 1) {
          impactProgress = 0;
        } else {
          const ease = 1 - Math.pow(1 - impactProgress, 3);
          const expand = ease * 36;
          const ringW = impactW + expand;
          const ringH = impactH + expand;
          const alpha = (1 - impactProgress) * 0.85;
          ctx.strokeStyle = `rgba(${themeColors.primaryRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, 2.5 * (1 - impactProgress));
          ctx.strokeRect(
            impactX - ringW / 2,
            impactY - ringH / 2,
            ringW,
            ringH
          );
        }
      }

      // Update & draw flying / landing sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        const alpha = (1 - sp.life / sp.maxLife) * 0.92;
        ctx.fillStyle =
          sp.tone === 0
            ? `rgba(${themeColors.primaryRgb}, ${alpha.toFixed(3)})`
            : sp.tone === 1
              ? `rgba(${themeColors.accentRgb}, ${alpha.toFixed(3)})`
              : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fillRect(sp.x - sp.size / 2, sp.y - sp.size / 2, sp.size, sp.size);
      }

      ctx.restore();

      const settled =
        (landed || atRestOnGlobe) &&
        sparks.length === 0 &&
        impactProgress === 0 &&
        Math.abs(targetFlight - flight) < 0.002;

      if (!settled) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const syncAndWake = () => {
      targetFlight = computeScrollTarget();
      if (reducedMotion) {
        setDocked(true);
        sprite.style.opacity = "0";
        return;
      }
      startLoop();
    };

    resize();
    targetFlight = computeScrollTarget();
    flight = targetFlight;
    prevFlight = flight;
    if (reducedMotion || targetFlight >= 0.992) {
      setDocked(true);
      sprite.style.opacity = "0";
    } else {
      setDocked(false);
      syncAndWake();
    }

    const onThemeChange = () => {
      themeColors = getActiveThemePreset();
    };
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      syncAndWake();
    };
    const onVisibilityChange = () => {
      if (!document.hidden) syncAndWake();
    };

    window.addEventListener("scroll", syncAndWake, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener(THEME_EVENT_NAME, onThemeChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncAndWake);
      window.removeEventListener("resize", resize);
      window.removeEventListener(THEME_EVENT_NAME, onThemeChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [originRef, targetId]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      />
      <div
        ref={spriteRef}
        aria-hidden="true"
        style={{ left: 0, top: 0, opacity: 0, willChange: "transform, opacity" }}
        className="pointer-events-none fixed z-40 flex items-center justify-center overflow-hidden border border-primary bg-[#0A0A0C] text-primary"
      >
        <span
          ref={iconWrapRef}
          className="flex h-full w-full items-center justify-center"
        >
          <TechIcon name={iconName} className="h-[58%] w-[58%]" />
        </span>
      </div>
    </>
  );
}
