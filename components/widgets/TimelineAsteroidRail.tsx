"use client";

import React, { useEffect, useRef } from "react";
import { getActiveThemePreset, THEME_EVENT_NAME } from "@/lib/theme-presets";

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

interface Shockwave {
  x: number;
  y: number;
  progress: number;
}

interface TimelineAsteroidRailProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  dotRefs: React.MutableRefObject<Array<HTMLSpanElement | null>>;
  dotCount: number;
  onLitChange: (litMask: number) => void;
}

const CANVAS_LEFT_OFFSET = 32;

export function TimelineAsteroidRail({
  containerRef,
  dotRefs,
  dotCount,
  onLitChange,
}: TimelineAsteroidRailProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onLitRef = useRef(onLitChange);
  const litMaskRef = useRef(0);

  useEffect(() => {
    onLitRef.current = onLitChange;
  }, [onLitChange]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let themeColors = getActiveThemePreset();

    let width = 64;
    let height = 300;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let dots: Array<{ x: number; y: number }> = [];

    let targetProgress = 0;
    let progress = 0;
    let velocityY = 0;
    let visible = false;
    let rafId = 0;
    let last = performance.now();
    let alive = true;

    const sparks: Spark[] = [];
    const waves: Shockwave[] = [];

    const setLitMask = (mask: number) => {
      if (litMaskRef.current === mask) return;
      litMaskRef.current = mask;
      onLitRef.current(mask);
    };

    const measure = () => {
      const rect = container.getBoundingClientRect();
      if (rect.height <= 0) return;

      width = 64;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));

      // Lock strictly onto the horizontal center of container's border-l line
      const railCanvasX = CANVAS_LEFT_OFFSET - container.clientLeft / 2;
      const topEdge = rect.top + container.clientTop;
      const nextDots: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < dotCount; i++) {
        const el = dotRefs.current[i];
        if (!el) continue;
        const dr = el.getBoundingClientRect();
        nextDots.push({
          x: railCanvasX,
          y: dr.top + dr.height / 2 - topEdge,
        });
      }
      dots = nextDots;
    };

    const computeTargetProgress = () => {
      if (reducedMotion) return 1;
      const rect = container.getBoundingClientRect();
      if (!dots.length || rect.height <= 0) return 0;

      const startY = Math.max(0, dots[0].y - 52);
      const endY = dots[dots.length - 1].y;
      const span = Math.max(1, endY - startY);
      const focusViewportY = window.innerHeight * 0.58;
      const localFocusY = focusViewportY - rect.top;

      return Math.min(1, Math.max(0, (localFocusY - startY) / span));
    };

    const spawnTrailSpark = (x: number, y: number, dirSign: number) => {
      if (sparks.length >= 36) sparks.shift();
      const vx = (Math.random() - 0.5) * 44;
      const vy = -dirSign * (24 + Math.random() * 54);
      sparks.push({
        x: x + (Math.random() - 0.5) * 3,
        y,
        vx,
        vy,
        life: 0,
        maxLife: 0.24 + Math.random() * 0.2,
        size: Math.random() > 0.5 ? 2.5 : 2,
        tone: Math.random() > 0.35 ? 0 : Math.random() > 0.5 ? 1 : 2,
      });
    };

    const spawnDotImpact = (x: number, y: number) => {
      waves.push({ x, y, progress: 0.001 });
      for (let i = 0; i < 10; i++) {
        if (sparks.length >= 48) sparks.shift();
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
        const speed = 38 + Math.random() * 76;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.3 + Math.random() * 0.2,
          size: i % 3 === 0 ? 3 : 2,
          tone: i % 4 === 0 ? 2 : i % 2 === 0 ? 0 : 1,
        });
      }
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
        setLitMask((1 << dotCount) - 1);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        return;
      }

      if (!dots.length) {
        measure();
      }
      if (!dots.length) return;

      const startY = Math.max(0, dots[0].y - 52);
      const endY = dots[dots.length - 1].y;
      const railX = CANVAS_LEFT_OFFSET - container.clientLeft / 2;

      const prevP = progress;
      progress += (targetProgress - progress) * Math.min(1, dt * 11);
      if (Math.abs(targetProgress - progress) < 0.0015) {
        progress = targetProgress;
      }

      const headY = startY + (endY - startY) * progress;
      const prevHeadY = startY + (endY - startY) * prevP;
      velocityY = (headY - prevHeadY) / dt;

      // Update lit dots & trigger impact shockwave on downward crossings
      let mask = 0;
      for (let i = 0; i < dots.length; i++) {
        const dotY = dots[i].y;
        if (headY >= dotY - 2) {
          mask |= 1 << i;
          if (prevHeadY < dotY - 2) {
            spawnDotImpact(dots[i].x, dotY);
          }
        }
      }
      setLitMask(mask);

      // Shed sparks while actively falling/moving along the rail
      if (Math.abs(velocityY) > 22 && Math.random() < 0.72) {
        spawnTrailSpark(railX, headY, velocityY >= 0 ? 1 : -1);
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Asteroid coma + streak tail riding along the existing timeline border
      if (progress > 0.008) {
        const speedNorm = Math.min(1, Math.abs(velocityY) / 480);
        const dirSign = velocityY >= -5 ? 1 : -1;
        const tailLen = 14 + speedNorm * 58;
        const tailEndY = Math.max(startY, Math.min(height, headY - dirSign * tailLen));

        // Tapered asteroid tail along the rail
        const tailGrad = ctx.createLinearGradient(railX, tailEndY, railX, headY);
        tailGrad.addColorStop(0, `rgba(${themeColors.accentRgb}, 0)`);
        tailGrad.addColorStop(0.45, `rgba(${themeColors.primaryRgb}, ${(0.45 + speedNorm * 0.4).toFixed(3)})`);
        tailGrad.addColorStop(1, `rgba(255, 255, 255, ${(0.7 + speedNorm * 0.28).toFixed(3)})`);
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 2 + speedNorm * 2.5;
        ctx.beginPath();
        ctx.moveTo(railX, tailEndY);
        ctx.lineTo(railX, headY);
        ctx.stroke();

        // Radial asteroid glow halo
        const glowR = 14 + speedNorm * 10;
        const coma = ctx.createRadialGradient(railX, headY, 1, railX, headY, glowR);
        coma.addColorStop(0, `rgba(255, 255, 255, ${(0.65 + speedNorm * 0.25).toFixed(3)})`);
        coma.addColorStop(0.32, `rgba(${themeColors.primaryRgb}, ${(0.6 + speedNorm * 0.25).toFixed(3)})`);
        coma.addColorStop(0.7, `rgba(${themeColors.accentRgb}, 0.16)`);
        coma.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = coma;
        ctx.beginPath();
        ctx.arc(railX, headY, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Sharp square asteroid core pixel centered on rail
        const coreSize = 5 + speedNorm * 2.5;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(
          railX - coreSize / 2,
          headY - coreSize / 2,
          coreSize,
          coreSize
        );
      }

      // Draw checkpoint impact shockwave rings
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.progress += dt * 2.6;
        if (w.progress >= 1) {
          waves.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - w.progress, 3);
        const box = 10 + ease * 24;
        const alpha = (1 - w.progress) * 0.9;
        ctx.strokeStyle = `rgba(${themeColors.primaryRgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(1, 2 * (1 - w.progress));
        ctx.strokeRect(w.x - box / 2, w.y - box / 2, box, box);
      }

      // Draw pixel ember sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.93;
        sp.vy *= 0.93;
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
        Math.abs(targetProgress - progress) < 0.0015 &&
        sparks.length === 0 &&
        waves.length === 0 &&
        Math.abs(headY - prevHeadY) < 0.05;

      if (!settled && visible) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const syncAndWake = () => {
      targetProgress = computeTargetProgress();
      if (reducedMotion) {
        setLitMask((1 << dotCount) - 1);
        return;
      }
      if (visible) startLoop();
    };

    measure();
    syncAndWake();

    const resizeObserver = new ResizeObserver(() => {
      measure();
      syncAndWake();
    });
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible) {
          measure();
          syncAndWake();
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px" }
    );
    visibilityObserver.observe(container);

    const onThemeChange = () => {
      themeColors = getActiveThemePreset();
      if (visible) startLoop();
    };
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      syncAndWake();
    };
    const onVisibilityChange = () => {
      if (!document.hidden && visible) syncAndWake();
    };

    window.addEventListener("scroll", syncAndWake, { passive: true });
    window.addEventListener(THEME_EVENT_NAME, onThemeChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("scroll", syncAndWake);
      window.removeEventListener(THEME_EVENT_NAME, onThemeChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [containerRef, dotRefs, dotCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -left-8 top-0 z-20 h-full w-16"
    />
  );
}
