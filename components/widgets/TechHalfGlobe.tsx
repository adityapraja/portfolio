"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SKILLS } from "@/lib/portfolio-data";
import { getActiveThemePreset, THEME_EVENT_NAME } from "@/lib/theme-presets";
import { TechIcon } from "../ui/TechIcons";

interface GlobePoint {
  name: string;
  category: string;
  x: number;
  y: number;
  z: number;
}

interface FlightArc {
  fromIdx: number;
  toIdx: number;
  samples: Array<{ x: number; y: number; z: number }>;
  speed: number;
  phase: number;
  accent: boolean;
}

const FLIGHT_PAIRS: Array<[string, string]> = [
  ["TypeScript", "React"],
  ["React", "Next.js"],
  ["Next.js", "Node.js"],
  ["Node.js", "Express"],
  ["Express", "PostgreSQL"],
  ["Express", "MongoDB"],
  ["MongoDB", "Redis"],
  ["PostgreSQL", "Docker"],
  ["Docker", "GitHub Actions"],
  ["GitHub Actions", "Vercel"],
  ["Linux", "Docker"],
  ["Python", "SQL"],
];

function buildFlightArcs(points: GlobePoint[]): FlightArc[] {
  const indexByName = new Map(points.map((p, i) => [p.name, i]));
  const SEGMENTS = 28;
  const arcs: FlightArc[] = [];

  FLIGHT_PAIRS.forEach(([fromName, toName], routeIdx) => {
    const fromIdx = indexByName.get(fromName);
    const toIdx = indexByName.get(toName);
    if (fromIdx === undefined || toIdx === undefined) return;

    const a = points[fromIdx];
    const b = points[toIdx];
    const dot = Math.max(-0.999, Math.min(0.999, a.x * b.x + a.y * b.y + a.z * b.z));
    const omega = Math.acos(dot);
    const sinOmega = Math.sin(omega);

    const samples: Array<{ x: number; y: number; z: number }> = [];
    for (let s = 0; s <= SEGMENTS; s++) {
      const t = s / SEGMENTS;
      let px: number;
      let py: number;
      let pz: number;
      if (sinOmega < 0.001) {
        px = (1 - t) * a.x + t * b.x;
        py = (1 - t) * a.y + t * b.y;
        pz = (1 - t) * a.z + t * b.z;
        const len = Math.hypot(px, py, pz) || 1;
        px /= len;
        py /= len;
        pz /= len;
      } else {
        const k1 = Math.sin((1 - t) * omega) / sinOmega;
        const k2 = Math.sin(t * omega) / sinOmega;
        px = k1 * a.x + k2 * b.x;
        py = k1 * a.y + k2 * b.y;
        pz = k1 * a.z + k2 * b.z;
      }
      // Lift flight arc smoothly above the sphere surface
      const alt = 1 + 0.16 * Math.sin(Math.PI * t);
      samples.push({ x: px * alt, y: py * alt, z: pz * alt });
    }

    arcs.push({
      fromIdx,
      toIdx,
      samples,
      speed: 0.34 + (routeIdx % 4) * 0.07,
      phase: (routeIdx * 0.37) % 1.4,
      accent: routeIdx % 2 === 0,
    });
  });

  return arcs;
}

function buildUpperHemispherePoints(names: Array<{ name: string; category: string }>): GlobePoint[] {
  const count = names.length;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return names.map((item, i) => {
    // Distribute across upper dome (y in [0.24, 0.94]) so icons stay clear above the name
    const t = (i + 0.5) / count;
    const y = 0.24 + 0.68 * t;
    const r = Math.sqrt(Math.max(0.01, 1 - y * y));
    const phi = i * goldenAngle;
    return {
      name: item.name,
      category: item.category,
      x: Math.cos(phi) * r,
      y,
      z: Math.sin(phi) * r,
    };
  });
}

function rotatePoint(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number
) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = y * cosP - z1 * sinP;
  const z2 = y * sinP + z1 * cosP;

  return { x: x1, y: y2, z: z2 };
}

export interface AsteroidOrigin {
  x: number;
  docY: number;
  size: number;
  blast: number;
  targetBlast: number;
}

export function TechHalfGlobe({
  onSelectSkill,
  asteroidIconName = "Docker",
  asteroidOriginRef,
}: {
  onSelectSkill?: (skill: string) => void;
  asteroidIconName?: string;
  asteroidOriginRef?: React.MutableRefObject<AsteroidOrigin | null>;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hoveredIdxRef = useRef<number | null>(null);
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const points = useMemo(
    () =>
      buildUpperHemispherePoints(
        SKILLS.map((s) => ({ name: s.name, category: s.category }))
      ),
    []
  );

  const flights = useMemo(() => buildFlightArcs(points), [points]);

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
    let radius = 160;
    let cx = 0;
    let cy = 0;

    let yaw = 0.4;
    let speedScale = 1;
    let themeColors = getActiveThemePreset();
    const pointer = { active: false, nx: 0, ny: 0, sx: 0, sy: 0 };
    let targetBlast = 0;
    let blast = 0;
    let last = performance.now();
    let rafId = 0;
    let alive = true;

    const DEBRIS = Array.from({ length: 44 }, (_, idx) => {
      const seed = Math.sin(idx * 78.233 + 13.7) * 43758.5453;
      const frac = seed - Math.floor(seed);
      return {
        angle: -Math.PI * 0.95 + ((idx + frac * 0.7) / 44) * Math.PI * 0.95 * 2 - Math.PI * 0.5,
        dist: 0.65 + frac * 1.45,
        lift: 20 + (idx % 6) * 14,
        size: idx % 3 === 0 ? 3 : 2,
        tone: idx % 3, // 0: primary, 1: accent, 2: white
      };
    });

    const ICON_SCATTER = points.map((pt, idx) => {
      const seed = Math.sin(idx * 45.164 + 7.31) * 19283.41;
      const frac = seed - Math.floor(seed);
      const baseAngle = Math.atan2(-pt.y, pt.x) + (frac - 0.5) * 0.85;
      return {
        dx: Math.cos(baseAngle) * (1.25 + (idx % 4) * 0.35),
        dy: Math.sin(baseAngle) * (1.05 + (idx % 3) * 0.3) - 0.35,
        rot: (idx % 2 === 0 ? 1 : -1) * (16 + (idx % 5) * 9),
      };
    });

    const syncScrollTarget = () => {
      const span = Math.max(240, window.innerHeight * 0.55);
      targetBlast = Math.min(1, Math.max(0, (window.scrollY - 36) / span));
    };

    const measure = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));

      radius = Math.min(Math.min(width, 780) * 0.44, height * 0.72);
      cx = width / 2;
      cy = height * 0.76;
    };

    const verticalFade = (sy: number) => {
      const start = height * 0.52;
      const end = height * 0.98;
      if (sy <= start) return 1;
      if (sy >= end) return 0;
      const t = (sy - start) / Math.max(1, end - start);
      return 1 - t * t * (3 - 2 * t);
    };

    const drawWireframe = (
      currentYaw: number,
      currentPitch: number,
      nowSeconds: number,
      currentBlast: number
    ) => {
      if (!width || !height) return;
      const b = reducedMotion ? 0 : currentBlast;
      const bEase = 1 - Math.pow(1 - b, 2.2);
      const fadeOut = Math.max(0, 1 - b * 0.95);
      const blastShift = (sx: number, sy: number, seed: number) => {
        if (bEase <= 0.001) return { ox: 0, oy: 0 };
        const dx = sx - cx;
        const dy = sy - cy;
        const len = Math.hypot(dx, dy) || 1;
        const jit = Math.sin(seed * 19.73) * 0.45;
        const nx = dx / len + jit;
        const ny = dy / len - 0.25 + Math.cos(seed * 11.31) * 0.35;
        return {
          ox: nx * radius * 1.15 * bEase,
          oy: ny * radius * 0.95 * bEase - 26 * bEase,
        };
      };

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Soft outer silhouette arc fading down past equator
      const arcSteps = 32;
      for (let s = 0; s < arcSteps; s++) {
        const a1 = Math.PI * 1.15 - (Math.PI * 1.3 * s) / arcSteps;
        const a2 = Math.PI * 1.15 - (Math.PI * 1.3 * (s + 1)) / arcSteps;
        const x1 = cx + Math.cos(a1) * radius;
        const y1 = cy - Math.sin(a1) * radius;
        const x2 = cx + Math.cos(a2) * radius;
        const y2 = cy - Math.sin(a2) * radius;
        const fade = verticalFade((y1 + y2) * 0.5) * fadeOut;
        if (fade <= 0.01) continue;
        const sh = blastShift((x1 + x2) * 0.5, (y1 + y2) * 0.5, s + 1);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.16 * fade).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x1 + sh.ox, y1 + sh.oy);
        ctx.lineTo(x2 + sh.ox, y2 + sh.oy);
        ctx.stroke();
      }

      // Meridians (12 vertical ribs extending smoothly past equator into soft fade)
      const meridians = 12;
      const latSteps = 16;
      const minLat = -0.45;
      const maxLat = Math.PI / 2;
      for (let m = 0; m < meridians; m++) {
        const phi = (Math.PI * 2 * m) / meridians;
        for (let s = 0; s < latSteps; s++) {
          const lat1 = minLat + (maxLat - minLat) * (s / latSteps);
          const lat2 = minLat + (maxLat - minLat) * ((s + 1) / latSteps);

          const p1 = rotatePoint(
            Math.cos(phi) * Math.cos(lat1),
            Math.sin(lat1),
            Math.sin(phi) * Math.cos(lat1),
            currentYaw,
            currentPitch
          );
          const p2 = rotatePoint(
            Math.cos(phi) * Math.cos(lat2),
            Math.sin(lat2),
            Math.sin(phi) * Math.cos(lat2),
            currentYaw,
            currentPitch
          );

          const sx1 = cx + p1.x * radius;
          const sy1 = cy - p1.y * radius;
          const sx2 = cx + p2.x * radius;
          const sy2 = cy - p2.y * radius;
          const fade = verticalFade((sy1 + sy2) * 0.5) * fadeOut;
          if (fade <= 0.01) continue;

          const sh = blastShift((sx1 + sx2) * 0.5, (sy1 + sy2) * 0.5, m * 17 + s);
          const depth = (p1.z + p2.z) * 0.5;
          const baseAlpha = depth >= 0 ? 0.14 : 0.045;
          ctx.strokeStyle = `rgba(255, 255, 255, ${(baseAlpha * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(sx1 + sh.ox, sy1 + sh.oy);
          ctx.lineTo(sx2 + sh.ox, sy2 + sh.oy);
          ctx.stroke();
        }
      }

      // Latitude rings fading softly toward lower globe
      const lats = [-0.26, 0.02, 0.32, 0.62, 0.86];
      const lonSteps = 32;
      for (let li = 0; li < lats.length; li++) {
        const y0 = lats[li];
        const rRing = Math.sqrt(Math.max(0, 1 - y0 * y0));
        for (let s = 0; s < lonSteps; s++) {
          const a1 = (Math.PI * 2 * s) / lonSteps;
          const a2 = (Math.PI * 2 * (s + 1)) / lonSteps;
          const p1 = rotatePoint(
            Math.cos(a1) * rRing,
            y0,
            Math.sin(a1) * rRing,
            currentYaw,
            currentPitch
          );
          const p2 = rotatePoint(
            Math.cos(a2) * rRing,
            y0,
            Math.sin(a2) * rRing,
            currentYaw,
            currentPitch
          );
          const sx1 = cx + p1.x * radius;
          const sy1 = cy - p1.y * radius;
          const sx2 = cx + p2.x * radius;
          const sy2 = cy - p2.y * radius;
          const fade = verticalFade((sy1 + sy2) * 0.5) * fadeOut;
          if (fade <= 0.01) continue;

          const sh = blastShift((sx1 + sx2) * 0.5, (sy1 + sy2) * 0.5, li * 41 + s);
          const depth = (p1.z + p2.z) * 0.5;
          if (li === 1) {
            ctx.strokeStyle =
              depth >= 0
                ? `rgba(${themeColors.primaryRgb}, ${(0.3 * fade).toFixed(3)})`
                : `rgba(${themeColors.accentRgb}, ${(0.14 * fade).toFixed(3)})`;
          } else {
            const baseAlpha = depth >= 0 ? 0.12 : 0.04;
            ctx.strokeStyle = `rgba(255, 255, 255, ${(baseAlpha * fade).toFixed(3)})`;
          }
          ctx.beginPath();
          ctx.moveTo(sx1 + sh.ox, sy1 + sh.oy);
          ctx.lineTo(sx2 + sh.ox, sy2 + sh.oy);
          ctx.stroke();
        }
      }

      // Great-circle flight arcs + moving flight trails between technologies
      const hoveredIdx = hoveredIdxRef.current;
      for (let arcIdx = 0; arcIdx < flights.length; arcIdx++) {
        const arc = flights[arcIdx];
        const isHighlighted =
          hoveredIdx !== null &&
          (arc.fromIdx === hoveredIdx || arc.toIdx === hoveredIdx);

        const arcShift = blastShift(
          cx + Math.cos(arcIdx * 1.4) * radius * 0.6,
          cy - Math.abs(Math.sin(arcIdx * 1.1)) * radius * 0.5,
          arcIdx * 29 + 5
        );

        const projected = arc.samples.map((pt) => {
          const r = rotatePoint(pt.x, pt.y, pt.z, currentYaw, currentPitch);
          const sx = cx + r.x * radius + arcShift.ox * 1.15;
          const sy = cy - r.y * radius + arcShift.oy * 1.15;
          return { sx, sy, z: r.z, fade: verticalFade(sy) * fadeOut };
        });

        // Base flight route curve
        for (let s = 0; s < projected.length - 1; s++) {
          const p1 = projected[s];
          const p2 = projected[s + 1];
          const fade = Math.min(p1.fade, p2.fade);
          if (fade <= 0.02) continue;
          const depth = (p1.z + p2.z) * 0.5;
          const depthAlpha = depth >= 0 ? 1 : 0.32;
          const alpha =
            (isHighlighted ? 0.52 : arc.accent ? 0.2 : 0.16) *
            fade *
            depthAlpha;
          ctx.strokeStyle = isHighlighted
            ? `rgba(${themeColors.primaryRgb}, ${alpha.toFixed(3)})`
            : arc.accent
              ? `rgba(${themeColors.primaryRgb}, ${alpha.toFixed(3)})`
              : `rgba(${themeColors.accentRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = isHighlighted ? 1.4 : 1;
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();
        }

        if (reducedMotion) continue;

        // Animated traveling flight pulse along the arc
        const cycleLen = 1.45;
        const headT = (nowSeconds * arc.speed + arc.phase) % cycleLen;
        const tailLen = 0.34;
        const tailT = headT - tailLen;

        for (let s = 0; s < projected.length - 1; s++) {
          const segT = (s + 0.5) / (projected.length - 1);
          if (segT < tailT || segT > headT) continue;
          const localProgress = (segT - tailT) / tailLen; // 0 at tail -> 1 at head
          const p1 = projected[s];
          const p2 = projected[s + 1];
          const fade = Math.min(p1.fade, p2.fade);
          if (fade <= 0.02) continue;
          const depth = (p1.z + p2.z) * 0.5;
          const depthFactor = depth >= 0 ? 1 : 0.35;
          const pulseAlpha = Math.pow(localProgress, 1.4) * fade * depthFactor;

          ctx.strokeStyle =
            localProgress > 0.78
              ? `rgba(255, 255, 255, ${pulseAlpha.toFixed(3)})`
              : arc.accent || isHighlighted
                ? `rgba(${themeColors.primaryRgb}, ${pulseAlpha.toFixed(3)})`
                : `rgba(${themeColors.accentRgb}, ${pulseAlpha.toFixed(3)})`;
          ctx.lineWidth = localProgress > 0.7 ? 2 : 1.5;
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();
        }

        // Crisp nose beacon at headT while inside [0, 1]
        if (headT >= 0 && headT <= 1) {
          const exactIdx = headT * (projected.length - 1);
          const i0 = Math.floor(exactIdx);
          const i1 = Math.min(projected.length - 1, i0 + 1);
          const frac = exactIdx - i0;
          const hx = projected[i0].sx + (projected[i1].sx - projected[i0].sx) * frac;
          const hy = projected[i0].sy + (projected[i1].sy - projected[i0].sy) * frac;
          const hz = projected[i0].z + (projected[i1].z - projected[i0].z) * frac;
          const hFade = verticalFade(hy);
          if (hFade > 0.05) {
            const bAlpha = hFade * (hz >= 0 ? 1 : 0.4);
            ctx.fillStyle = `rgba(255, 255, 255, ${bAlpha.toFixed(3)})`;
            ctx.fillRect(hx - 1.5, hy - 1.5, 3, 3);
          }
        }
      }

      // Radial explosion debris pixels bursting out while scrolling past hero
      if (b > 0.015 && b < 0.99) {
        const sparkAlpha = Math.sin(b * Math.PI) * 0.9;
        for (const d of DEBRIS) {
          const dist = radius * (0.25 + d.dist * bEase * 1.45);
          const px = cx + Math.cos(d.angle) * dist;
          const py = cy + Math.sin(d.angle) * dist * 0.85 - d.lift * bEase;
          ctx.fillStyle =
            d.tone === 0
              ? `rgba(${themeColors.primaryRgb}, ${sparkAlpha.toFixed(3)})`
              : d.tone === 1
                ? `rgba(${themeColors.accentRgb}, ${sparkAlpha.toFixed(3)})`
                : `rgba(255, 255, 255, ${(sparkAlpha * 0.75).toFixed(3)})`;
          ctx.fillRect(px - d.size / 2, py - d.size / 2, d.size, d.size);
        }
      }

      ctx.restore();
    };

    const lastZ = new Array<number>(points.length).fill(-1);
    const asteroidIdx = points.findIndex((p) => p.name === asteroidIconName);
    let lockedOrigin: { x: number; docY: number; size: number } | null = null;

    const updateIcons = (
      currentYaw: number,
      currentPitch: number,
      currentBlast: number
    ) => {
      const b = reducedMotion ? 0 : currentBlast;
      const bEase = 1 - Math.pow(1 - b, 2);
      const containerRect =
        asteroidOriginRef && asteroidIdx >= 0
          ? container.getBoundingClientRect()
          : null;

      for (let i = 0; i < points.length; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const pt = points[i];
        const r = rotatePoint(pt.x, pt.y, pt.z, currentYaw, currentPitch);

        const baseSx = cx + r.x * radius;
        const baseSy = cy - r.y * radius;
        const isAsteroid = i === asteroidIdx;
        const depthNorm = (r.z + 1) / 2; // 0 (back) .. 1 (front)
        const baseScale = 0.72 + depthNorm * 0.34;

        if (isAsteroid && asteroidOriginRef && containerRect) {
          if (b <= 0.025) {
            lockedOrigin = null;
          } else if (!lockedOrigin) {
            lockedOrigin = {
              x: containerRect.left + baseSx,
              docY: window.scrollY + containerRect.top + baseSy,
              size: 40 * baseScale,
            };
          }

          const src = lockedOrigin ?? {
            x: containerRect.left + baseSx,
            docY: window.scrollY + containerRect.top + baseSy,
            size: 40 * baseScale,
          };

          asteroidOriginRef.current = {
            x: src.x,
            docY: src.docY,
            size: src.size,
            blast: b,
            targetBlast: reducedMotion ? 0 : targetBlast,
          };
        }

        // Hand off asteroid icon to GlobeAsteroidBridge as soon as blast starts
        if (isAsteroid && b > 0.025) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        const scatter = ICON_SCATTER[i];
        const sx = baseSx + scatter.dx * radius * bEase;
        const sy = baseSy + scatter.dy * radius * bEase;
        const rot = scatter.rot * bEase;

        const isHovered = hoveredIdxRef.current === i && b < 0.15;
        const vFade = verticalFade(baseSy);

        const scale = (isHovered ? 1.14 : baseScale) * (1 - bEase * 0.32);
        const opacity =
          (isHovered ? 1 : (0.24 + depthNorm * 0.76) * Math.max(0.25, vFade)) *
          Math.max(0, 1 - b * 0.92);
        const zIndex = isHovered ? 40 : Math.round(depthNorm * 25) + 5;

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = b > 0.45 ? "none" : "auto";
        if (lastZ[i] !== zIndex) {
          lastZ[i] = zIndex;
          el.style.zIndex = String(zIndex);
        }
      }
    };

    let visible = true;

    const startLoop = () => {
      const blastPending = Math.abs(targetBlast - blast) >= 0.001;
      if (!alive || rafId || (!visible && !blastPending) || document.hidden) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    };

    const frame = (now: number) => {
      rafId = 0;
      const blastPending = Math.abs(targetBlast - blast) >= 0.001;
      if (!alive || (!visible && !blastPending) || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      const targetSpeed = hoveredIdxRef.current !== null ? 0.12 : 1;
      speedScale += (targetSpeed - speedScale) * Math.min(1, dt * 8);
      blast += (targetBlast - blast) * Math.min(1, dt * 11);
      if (Math.abs(targetBlast - blast) < 0.001) blast = targetBlast;

      pointer.sx += (pointer.nx - pointer.sx) * Math.min(1, dt * 6);
      pointer.sy += (pointer.ny - pointer.sy) * Math.min(1, dt * 6);

      if (!reducedMotion) {
        yaw += dt * 0.26 * speedScale;
      }

      const activeYaw = yaw + pointer.sx * 0.35;
      const activePitch = 0.18 + pointer.sy * 0.12;

      drawWireframe(activeYaw, activePitch, now / 1000, blast);
      updateIcons(activeYaw, activePitch, blast);

      if (visible || Math.abs(targetBlast - blast) >= 0.001) {
        rafId = requestAnimationFrame(frame);
      }
    };

    syncScrollTarget();
    blast = targetBlast;
    measure();
    const observer = new ResizeObserver(() => {
      measure();
      if (!rafId) {
        const activeYaw = yaw + pointer.sx * 0.35;
        const activePitch = 0.18 + pointer.sy * 0.12;
        drawWireframe(activeYaw, activePitch, performance.now() / 1000, blast);
        updateIcons(activeYaw, activePitch, blast);
      }
    });
    observer.observe(container);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true;
        if (visible) {
          syncScrollTarget();
          startLoop();
        }
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(container);

    const onScroll = () => {
      syncScrollTarget();
      if (!rafId) startLoop();
    };
    const onVisibilityChange = () => {
      if (!document.hidden) startLoop();
    };
    const onThemeChange = () => {
      themeColors = getActiveThemePreset();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener(THEME_EVENT_NAME, onThemeChange);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.active = true;
      pointer.nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.nx = 0;
      pointer.ny = 0;
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    motionQuery.addEventListener("change", onMotionChange);

    startLoop();

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener(THEME_EVENT_NAME, onThemeChange);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, [points, flights, asteroidIconName, asteroidOriginRef]);

  return (
    <div className="relative flex w-full flex-col items-center">
      <div
        ref={containerRef}
        className="relative h-[320px] w-full max-w-5xl sm:h-[400px] lg:h-[430px]"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none block h-full w-full"
        />

        {/* 3D Projected Technology Icon Nodes */}
        {points.map((pt, idx) => {
          const isHovered = hoveredName === pt.name;
          return (
            <button
              key={pt.name}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              aria-label={`Inspect ${pt.name} skill`}
              onMouseEnter={() => {
                hoveredIdxRef.current = idx;
                setHoveredName(pt.name);
              }}
              onMouseLeave={() => {
                hoveredIdxRef.current = null;
                setHoveredName(null);
              }}
              onFocus={() => {
                hoveredIdxRef.current = idx;
                setHoveredName(pt.name);
              }}
              onBlur={() => {
                hoveredIdxRef.current = null;
                setHoveredName(null);
              }}
              onClick={() => onSelectSkill?.(pt.name)}
              style={{ left: 0, top: 0, willChange: "transform, opacity" }}
              className={`group absolute flex h-10 w-10 cursor-pointer items-center justify-center border transition-colors ${
                isHovered
                  ? "border-primary bg-[#0A0A0C] text-primary shadow-[0_0_16px_rgba(var(--primary-rgb,255,90,54),0.35)]"
                  : "border-[#27272A] bg-[#0A0A0C]/90 text-white hover:border-primary"
              }`}
            >
              <motion.span
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 500, damping: 28 }
                }
              >
                <TechIcon name={pt.name} className="h-[18px] w-[18px]" />
              </motion.span>

              {isHovered && (
                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap border border-primary bg-[#0A0A0C] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white uppercase">
                  {pt.name}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
