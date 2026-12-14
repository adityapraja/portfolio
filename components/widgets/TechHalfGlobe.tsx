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
  const catBackRef = useRef<SVGSVGElement | null>(null);
  const catPawsRef = useRef<SVGSVGElement | null>(null);
  const catActorRef = useRef<SVGGElement | null>(null);
  const catHeadRef = useRef<SVGGElement | null>(null);
  const catEyesRef = useRef<SVGGElement | null>(null);
  const catEarRightRef = useRef<SVGGElement | null>(null);
  const catTailRef = useRef<SVGGElement | null>(null);
  const catBatPawRef = useRef<SVGGElement | null>(null);
  const catRestPawRef = useRef<SVGGElement | null>(null);
  const catSwipeGroupRef = useRef<SVGGElement | null>(null);
  const catSlashTopRef = useRef<SVGPathElement | null>(null);
  const catSlashMidRef = useRef<SVGPathElement | null>(null);
  const catSlashBotRef = useRef<SVGPathElement | null>(null);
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
    let catSpinBoost = 0;
    let lastBatIdx = -1;
    const mountTimeSec = performance.now() / 1000;
    let themeColors = getActiveThemePreset();
    const pointer = { active: false, nx: 0, ny: 0, sx: 0, sy: 0 };
    let targetBlast = 0;
    let blast = 0;
    let last = performance.now();
    let rafId = 0;
    let alive = true;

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

      const isMobile = width < 480;
      const maxHorizRadius = isMobile
        ? width * 0.43
        : Math.min(width, 760) * 0.42;
      radius = Math.min(maxHorizRadius, height * 0.65);
      cx = width / 2;
      cy = height * (isMobile ? 0.84 : 0.78);

      const vbX = -1.7;
      const vbY = -1.55;
      const vbW = 3.4;
      const vbH = 1.95;
      const svgLeft = `${(cx + vbX * radius).toFixed(1)}px`;
      const svgTop = `${(cy + vbY * radius).toFixed(1)}px`;
      const svgW = `${(vbW * radius).toFixed(1)}px`;
      const svgH = `${(vbH * radius).toFixed(1)}px`;

      for (const layer of [catBackRef.current, catPawsRef.current]) {
        if (!layer) continue;
        layer.style.left = svgLeft;
        layer.style.top = svgTop;
        layer.style.width = svgW;
        layer.style.height = svgH;
      }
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
      nowSeconds: number
    ) => {
      if (!width || !height) return;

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
        const fade = verticalFade((y1 + y2) * 0.5);
        if (fade <= 0.01) continue;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.34 * fade).toFixed(3)})`;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.lineWidth = 1;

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
          const fade = verticalFade((sy1 + sy2) * 0.5);
          if (fade <= 0.01) continue;

          const depth = (p1.z + p2.z) * 0.5;
          const baseAlpha = depth >= 0 ? 0.21 : 0.075;
          ctx.strokeStyle = `rgba(255, 255, 255, ${(baseAlpha * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(sx1, sy1);
          ctx.lineTo(sx2, sy2);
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
          const fade = verticalFade((sy1 + sy2) * 0.5);
          if (fade <= 0.01) continue;

          const depth = (p1.z + p2.z) * 0.5;
          if (li === 1) {
            ctx.strokeStyle =
              depth >= 0
                ? `rgba(${themeColors.primaryRgb}, ${(0.42 * fade).toFixed(3)})`
                : `rgba(${themeColors.accentRgb}, ${(0.21 * fade).toFixed(3)})`;
          } else {
            const baseAlpha = depth >= 0 ? 0.19 : 0.07;
            ctx.strokeStyle = `rgba(255, 255, 255, ${(baseAlpha * fade).toFixed(3)})`;
          }
          ctx.beginPath();
          ctx.moveTo(sx1, sy1);
          ctx.lineTo(sx2, sy2);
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

        const projected = arc.samples.map((pt) => {
          const r = rotatePoint(pt.x, pt.y, pt.z, currentYaw, currentPitch);
          const sx = cx + r.x * radius;
          const sy = cy - r.y * radius;
          return { sx, sy, z: r.z, fade: verticalFade(sy) };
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
            (isHighlighted ? 0.58 : arc.accent ? 0.28 : 0.22) *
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

      ctx.restore();
    };

    const lastZ = new Array<number>(points.length).fill(-1);
    const asteroidIdx = points.findIndex((p) => p.name === asteroidIconName);
    const ASTEROID_HANDOFF = 0.1;
    let lockedOrigin: { x: number; docY: number; size: number } | null = null;
    const asteroidNorm = { x: 0.18, y: -0.78 };

    const updateIcons = (
      currentYaw: number,
      currentPitch: number,
      currentBlast: number
    ) => {
      const b = reducedMotion ? 0 : currentBlast;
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

        if (isAsteroid) {
          asteroidNorm.x = (baseSx - cx) / Math.max(1, radius);
          asteroidNorm.y = (baseSy - cy) / Math.max(1, radius);
        }

        if (isAsteroid && asteroidOriginRef && containerRect) {
          if (b <= ASTEROID_HANDOFF) {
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

        // Hand off asteroid icon to GlobeAsteroidBridge right as cat paw strikes it
        if (isAsteroid && b > ASTEROID_HANDOFF) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }

        const isHovered = hoveredIdxRef.current === i;
        const vFade = verticalFade(baseSy);

        const isStrikeImpact =
          isAsteroid && b > ASTEROID_HANDOFF * 0.65 && b <= ASTEROID_HANDOFF;
        const scale = isStrikeImpact ? 1.18 : isHovered ? 1.14 : baseScale;
        const opacity =
          isHovered || isStrikeImpact
            ? 1
            : (0.24 + depthNorm * 0.76) * Math.max(0.25, vFade);
        const zIndex =
          isHovered || isStrikeImpact ? 40 : Math.round(depthNorm * 25) + 5;

        el.style.borderColor = isStrikeImpact ? "var(--primary)" : "";
        el.style.boxShadow = isStrikeImpact
          ? `0 0 18px rgba(${themeColors.primaryRgb}, 0.72)`
          : "";

        el.style.transform = `translate3d(${baseSx.toFixed(1)}px, ${baseSy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = "auto";
        if (lastZ[i] !== zIndex) {
          lastZ[i] = zIndex;
          el.style.zIndex = String(zIndex);
        }
      }
    };

    let visible = true;

    const updateCat = (nowSeconds: number, currentBlast: number) => {
      const b = reducedMotion ? 0 : currentBlast;
      const px = reducedMotion ? 0 : pointer.sx;
      const py = reducedMotion ? 0 : pointer.sy;
      const age = Math.max(0, nowSeconds - mountTimeSec);

      // 1. Arrival entrance ("comes"): cat peeks & pads in behind the dome
      const enterRaw = reducedMotion ? 1 : Math.min(1, Math.max(0, (age - 0.18) / 0.85));
      const enterEase = 1 - Math.pow(1 - enterRaw, 3);
      const arriveX = (1 - enterEase) * 0.34;
      const arriveY = (1 - enterEase) * 0.48;

      // 2. Idle globe-spin bat vs. Scroll-triggered strike on the asteroid icon
      let batX = 0;
      let batY = 0;
      let batRot = 0;
      let headLeanX = 0;
      let headLeanY = 0;
      let headTilt = 0;
      let swipeOpacity = 0;
      let swipeCoords: [number, number, number, number, number, number] = [
        0.42, -0.89, 0.04, -1.04, -0.34, -0.89,
      ];
      let earTwitch = 0;
      let eyeFocusX = 0;
      let eyeFocusY = 0;

      if (!reducedMotion && b > 0.004) {
        // Scroll strike: paw aims directly at the Docker icon and bats it off as an asteroid
        const goalX = asteroidNorm.x - 0.38;
        const goalY = asteroidNorm.y + 0.88;
        const windX = goalX + 0.22;
        const windY = goalY - 0.16;

        if (b <= ASTEROID_HANDOFF) {
          const p = b / ASTEROID_HANDOFF;
          if (p < 0.45) {
            const t = p / 0.45;
            const e = t * t * (3 - 2 * t);
            batX = windX * e;
            batY = windY * e;
            batRot = -28 * e;
            headLeanX = (asteroidNorm.x - 0.12) * 0.08 * e;
            headLeanY = -0.02 * e;
            headTilt = -5 * e;
          } else {
            const t = (p - 0.45) / 0.55;
            const e = t * t * (2 - t * 0.35);
            const clapped = Math.min(1, e);
            batX = windX + (goalX - windX) * clapped;
            batY = windY + (goalY - windY) * clapped;
            batRot = -28 + 52 * clapped;
            headLeanX = (asteroidNorm.x - 0.12) * 0.12;
            headLeanY = 0.02 * clapped;
            headTilt = -5 + 8 * clapped;
            swipeOpacity = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.85) * 0.95;
          }
        } else if (b <= ASTEROID_HANDOFF + 0.22) {
          // Follow-through swipe just past icon
          const after = (b - ASTEROID_HANDOFF) / 0.22;
          const e = 1 - Math.pow(1 - after, 2.2);
          batX = goalX - 0.16 * e;
          batY = goalY + 0.08 * e;
          batRot = 24 - 12 * e;
          headLeanX = (asteroidNorm.x - 0.12) * 0.12 * (1 - after * 0.4);
          headLeanY = 0.03 * (1 - after);
          swipeOpacity = Math.max(0, (1 - after * 1.8) * 0.85);
        } else {
          // Smoothly retract paw back to resting perch while intact globe keeps spinning
          const ret = Math.min(1, (b - (ASTEROID_HANDOFF + 0.22)) / 0.3);
          const e = ret * ret * (3 - 2 * ret);
          batX = (goalX - 0.16) * (1 - e);
          batY = (goalY + 0.08) * (1 - e);
          batRot = 12 * (1 - e);
          headLeanX = (asteroidNorm.x - 0.12) * 0.072 * (1 - e);
          swipeOpacity = 0;
        }

        eyeFocusX = Math.max(-0.04, Math.min(0.04, (asteroidNorm.x - 0.12) * 0.06));
        eyeFocusY = Math.max(-0.02, Math.min(0.03, (asteroidNorm.y + 1.05) * 0.04));

        swipeCoords = [
          0.38 + windX,
          -0.88 + windY,
          asteroidNorm.x + 0.08,
          asteroidNorm.y - 0.12,
          asteroidNorm.x - 0.14,
          asteroidNorm.y + 0.07,
        ];
      } else if (!reducedMotion && age >= 1.15) {
        const elapsed = age - 1.15;
        const cycleLen = 5.2;
        const cycleIdx = Math.floor(elapsed / cycleLen);
        const c = elapsed % cycleLen;

        if (c < 0.32) {
          const t = c / 0.32;
          const e = t * t * (3 - 2 * t);
          batX = 0.08 * e;
          batY = -0.14 * e;
          batRot = -22 * e;
          headLeanX = -0.02 * e;
          headLeanY = -0.02 * e;
          headTilt = -4 * e;
        } else if (c < 0.68) {
          const t = (c - 0.32) / 0.36;
          const e = 1 - Math.pow(1 - t, 2.4);
          batX = 0.08 - 0.72 * e;
          batY = -0.14 + 0.09 * Math.sin(Math.PI * t);
          batRot = -22 + 48 * e;
          headLeanX = -0.02 - 0.06 * e;
          headLeanY = 0.02 * Math.sin(Math.PI * t);
          headTilt = -4 - 5 * e;
          swipeOpacity = Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.85;

          if (c >= 0.4 && lastBatIdx !== cycleIdx) {
            lastBatIdx = cycleIdx;
            catSpinBoost += 2.15;
          }
        } else if (c < 1.25) {
          const t = (c - 0.68) / 0.57;
          const e = 1 - Math.pow(1 - t, 3);
          batX = -0.64 * (1 - e);
          batY = 0;
          batRot = 26 * (1 - e);
          headLeanX = -0.08 * (1 - e);
          headTilt = -9 * (1 - e);
          swipeOpacity = Math.max(0, (1 - t * 2.2) * 0.45);
        } else if (c > 2.9 && c < 3.22) {
          earTwitch = Math.sin(((c - 2.9) / 0.32) * Math.PI) * 14;
        }
      }

      const tailSway = reducedMotion ? 0 : Math.sin(nowSeconds * 2.05) * 9;
      const breath = reducedMotion ? 0 : Math.sin(nowSeconds * 1.6);

      if (catBackRef.current) {
        catBackRef.current.style.opacity = (0.58 * enterEase).toFixed(3);
      }
      if (catPawsRef.current) {
        catPawsRef.current.style.opacity = (0.88 * enterEase).toFixed(3);
      }

      catActorRef.current?.setAttribute(
        "transform",
        `translate(${arriveX.toFixed(4)} ${arriveY.toFixed(4)})`
      );

      catHeadRef.current?.setAttribute(
        "transform",
        `translate(${(headLeanX + px * 0.028).toFixed(4)} ${(headLeanY + py * 0.014 + breath * 0.008).toFixed(4)}) rotate(${(headTilt + px * 2.2).toFixed(2)} 0.12 -1.04)`
      );

      catEyesRef.current?.setAttribute(
        "transform",
        `translate(${(px * 0.018 + eyeFocusX + headLeanX * 0.25).toFixed(4)} ${(py * 0.014 + eyeFocusY + 0.006).toFixed(4)})`
      );

      catEarRightRef.current?.setAttribute(
        "transform",
        `rotate(${earTwitch.toFixed(2)} 0.315 -1.245)`
      );

      catTailRef.current?.setAttribute(
        "transform",
        `rotate(${(tailSway + px * 4).toFixed(2)} 0.74 -0.68)`
      );

      catRestPawRef.current?.setAttribute(
        "transform",
        `translate(${(arriveX + px * 0.015).toFixed(4)} ${(arriveY + breath * 0.01).toFixed(4)})`
      );

      catBatPawRef.current?.setAttribute(
        "transform",
        `translate(${(arriveX + batX + px * 0.015).toFixed(4)} ${(arriveY + batY + breath * 0.012).toFixed(4)}) rotate(${batRot.toFixed(2)} 0.38 -0.88)`
      );

      if (catSwipeGroupRef.current) {
        catSwipeGroupRef.current.style.opacity = swipeOpacity.toFixed(3);
        if (swipeOpacity > 0.005) {
          const [sx, sy, mx, my, ex, ey] = swipeCoords;
          const dx = ex - sx;
          const dy = ey - sy;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;

          const buildClawPath = (perpOffset: number, trim: number) => {
            const csx = sx + dx * trim + nx * perpOffset;
            const csy = sy + dy * trim + ny * perpOffset;
            const cmx = mx + nx * perpOffset;
            const cmy = my + ny * perpOffset;
            const cex = ex - dx * trim + nx * perpOffset;
            const cey = ey - dy * trim + ny * perpOffset;
            return `M ${csx.toFixed(3)} ${csy.toFixed(3)} Q ${cmx.toFixed(3)} ${cmy.toFixed(3)} ${cex.toFixed(3)} ${cey.toFixed(3)}`;
          };

          catSlashTopRef.current?.setAttribute("d", buildClawPath(-0.046, 0.08));
          catSlashMidRef.current?.setAttribute("d", buildClawPath(0, 0));
          catSlashBotRef.current?.setAttribute("d", buildClawPath(0.046, 0.08));
        }
      }
    };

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
        catSpinBoost *= Math.exp(-dt * 2.1);
        if (catSpinBoost < 0.002) catSpinBoost = 0;
        yaw += dt * (0.26 * speedScale + catSpinBoost * speedScale);
      }

      const activeYaw = yaw + pointer.sx * 0.35;
      const activePitch = 0.18 + pointer.sy * 0.12;

      drawWireframe(activeYaw, activePitch, now / 1000);
      updateIcons(activeYaw, activePitch, blast);
      updateCat(now / 1000, blast);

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
        drawWireframe(activeYaw, activePitch, performance.now() / 1000);
        updateIcons(activeYaw, activePitch, blast);
        updateCat(performance.now() / 1000, blast);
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
        className="relative h-[275px] w-full max-w-5xl sm:h-[400px] lg:h-[430px]"
      >
        {/* Minimal Geometric Cat Peeking Behind the Globe */}
        <svg
          ref={catBackRef}
          aria-hidden="true"
          viewBox="-1.7 -1.55 3.4 1.95"
          fill="none"
          className="pointer-events-none absolute z-[2]"
          style={{ left: 0, top: 0, width: 0, height: 0, opacity: 0 }}
        >
          <defs>
            <mask id="cat-outside-globe-mask">
              <rect x="-1.7" y="-1.55" width="3.4" height="1.95" fill="white" />
              <circle cx="0" cy="0" r="1.005" fill="black" />
            </mask>
          </defs>

          <g mask="url(#cat-outside-globe-mask)">
            <g ref={catActorRef}>
              {/* Sharp geometric origami tail curving outside right flank */}
              <g ref={catTailRef}>
                <path
                  d="M 0.78 -0.66 L 0.98 -0.74 L 1.09 -0.94 L 1.02 -1.18 L 1.12 -1.24"
                  stroke="rgba(255,255,255,0.48)"
                  strokeWidth="0.028"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
                <path
                  d="M 0.78 -0.66 L 0.98 -0.74 L 1.09 -0.94 L 1.02 -1.18 L 1.12 -1.24"
                  stroke="#0A0A0D"
                  strokeWidth="0.014"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
                <polygon
                  points="1.10,-1.27 1.16,-1.25 1.14,-1.20 1.08,-1.22"
                  fill="var(--primary)"
                />
              </g>

              {/* Low-poly Origami Cat Head peeking above the globe */}
              <g ref={catHeadRef}>
                {/* Unified seamless head fill (no overlapping border across face) */}
                <polygon
                  points="-0.16,-0.88 -0.25,-1.08 -0.17,-1.22 -0.20,-1.44 0.02,-1.27 0.22,-1.27 0.41,-1.22 0.49,-1.08 0.40,-0.88"
                  fill="#0A0A0D"
                />
                {/* Outer head contour strokes (left cheek/ear, top brow, right cheek) */}
                <path
                  d="M -0.16 -0.88 L -0.25 -1.08 L -0.17 -1.22 L -0.20 -1.44 L 0.02 -1.27 L 0.22 -1.27 M 0.41 -1.22 L 0.49 -1.08 L 0.40 -0.88"
                  stroke="rgba(255,255,255,0.52)"
                  strokeWidth="0.011"
                  strokeLinejoin="miter"
                  strokeLinecap="square"
                />
                {/* Subtle forehead & cheek origami crease accents (clear of eyes) */}
                <path
                  d="M 0.02 -1.27 L 0.12 -1.19 L 0.22 -1.27 M -0.25 -1.08 L -0.13 -1.06 M 0.49 -1.08 L 0.37 -1.06"
                  stroke="rgba(var(--accent-rgb, 117, 106, 159), 0.3)"
                  strokeWidth="0.007"
                />
                {/* Left ear inner triangle */}
                <polygon
                  points="-0.14,-1.23 -0.16,-1.37 -0.02,-1.28"
                  fill="rgba(var(--accent-rgb, 117, 106, 159), 0.26)"
                  stroke="var(--accent)"
                  strokeWidth="0.007"
                />

                {/* Right ear (only outer ear edges stroked so twitch leaves zero face seam) */}
                <g ref={catEarRightRef}>
                  <polygon
                    points="0.21,-1.26 0.44,-1.44 0.41,-1.21 0.31,-1.18"
                    fill="#0A0A0D"
                  />
                  <path
                    d="M 0.22 -1.27 L 0.44 -1.44 L 0.41 -1.22"
                    stroke="rgba(255,255,255,0.52)"
                    strokeWidth="0.011"
                    strokeLinejoin="miter"
                    strokeLinecap="square"
                  />
                  <polygon
                    points="0.26,-1.28 0.40,-1.37 0.38,-1.23"
                    fill="rgba(var(--primary-rgb, 255, 90, 54), 0.26)"
                    stroke="var(--primary)"
                    strokeWidth="0.007"
                  />
                </g>

                {/* Slanted cool origami cat eyes + nose + crisp whiskers */}
                <g ref={catEyesRef}>
                  {/* Left & Right slanted cat eyes */}
                  <polygon
                    points="-0.06,-1.135 0.055,-1.098 0.02,-1.062 -0.055,-1.088"
                    fill="var(--primary)"
                    fillOpacity="0.92"
                    stroke="rgba(255,255,255,0.75)"
                    strokeWidth="0.007"
                  />
                  <polygon
                    points="0.30,-1.135 0.185,-1.098 0.22,-1.062 0.295,-1.088"
                    fill="var(--primary)"
                    fillOpacity="0.92"
                    stroke="rgba(255,255,255,0.75)"
                    strokeWidth="0.007"
                  />
                  {/* Tiny white pinpoint eye glints */}
                  <rect x="-0.015" y="-1.112" width="0.014" height="0.014" fill="#FFFFFF" />
                  <rect x="0.242" y="-1.112" width="0.014" height="0.014" fill="#FFFFFF" />

                  {/* Sharp diamond nose */}
                  <polygon
                    points="0.095,-1.035 0.145,-1.035 0.12,-1.005"
                    fill="#FFFFFF"
                    fillOpacity="0.88"
                  />

                  {/* Crisp diagonal whisker lines */}
                  <line x1="-0.12" y1="-1.065" x2="-0.31" y2="-1.10" stroke="rgba(255,255,255,0.38)" strokeWidth="0.006" />
                  <line x1="-0.12" y1="-1.035" x2="-0.33" y2="-1.045" stroke="rgba(255,255,255,0.28)" strokeWidth="0.006" />
                  <line x1="0.36" y1="-1.065" x2="0.55" y2="-1.10" stroke="rgba(255,255,255,0.38)" strokeWidth="0.006" />
                  <line x1="0.36" y1="-1.035" x2="0.57" y2="-1.045" stroke="rgba(255,255,255,0.28)" strokeWidth="0.006" />
                </g>
              </g>
            </g>
          </g>
        </svg>

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none relative z-[10] block h-full w-full"
        />

        {/* Faceted Origami Cat Paws Over the Globe + Spin Swipe Streak */}
        <svg
          ref={catPawsRef}
          aria-hidden="true"
          viewBox="-1.7 -1.55 3.4 1.95"
          fill="none"
          className="pointer-events-none absolute z-[28]"
          style={{ left: 0, top: 0, width: 0, height: 0, opacity: 0 }}
        >
          {/* Three-line claw slash when paw attacks the icon or swipes the globe */}
          <g ref={catSwipeGroupRef} style={{ opacity: 0 }}>
            <path
              ref={catSlashTopRef}
              d="M 0.36 -0.94 Q 0.04 -1.09 -0.28 -0.94"
              stroke="#FFFFFF"
              strokeOpacity="0.88"
              strokeWidth="0.011"
              strokeLinecap="round"
            />
            <path
              ref={catSlashMidRef}
              d="M 0.42 -0.89 Q 0.04 -1.04 -0.34 -0.89"
              stroke="var(--primary)"
              strokeWidth="0.017"
              strokeLinecap="round"
            />
            <path
              ref={catSlashBotRef}
              d="M 0.36 -0.84 Q 0.04 -0.99 -0.28 -0.84"
              stroke="var(--primary)"
              strokeOpacity="0.84"
              strokeWidth="0.011"
              strokeLinecap="round"
            />
          </g>

          {/* Left Faceted Resting Paw */}
          <g ref={catRestPawRef}>
            <polygon
              points="-0.31,-0.96 -0.29,-0.87 -0.20,-0.84 -0.11,-0.87 -0.12,-0.97"
              fill="#0A0A0D"
              stroke="rgba(255,255,255,0.56)"
              strokeWidth="0.011"
              strokeLinejoin="miter"
            />
            <line x1="-0.25" y1="-0.855" x2="-0.25" y2="-0.90" stroke="var(--accent)" strokeWidth="0.011" />
            <line x1="-0.205" y1="-0.845" x2="-0.205" y2="-0.895" stroke="var(--accent)" strokeWidth="0.011" />
            <line x1="-0.16" y1="-0.855" x2="-0.16" y2="-0.90" stroke="var(--accent)" strokeWidth="0.011" />
          </g>

          {/* Right Faceted Batting Paw */}
          <g ref={catBatPawRef}>
            <polygon
              points="0.30,-0.98 0.27,-0.87 0.38,-0.81 0.50,-0.86 0.47,-0.98"
              fill="#0A0A0D"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="0.012"
              strokeLinejoin="miter"
            />
            <line x1="0.33" y1="-0.835" x2="0.33" y2="-0.895" stroke="var(--primary)" strokeWidth="0.012" />
            <line x1="0.385" y1="-0.818" x2="0.385" y2="-0.885" stroke="var(--primary)" strokeWidth="0.012" />
            <line x1="0.44" y1="-0.835" x2="0.44" y2="-0.895" stroke="var(--primary)" strokeWidth="0.012" />
          </g>
        </svg>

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
              className={`group absolute flex h-8 w-8 cursor-pointer items-center justify-center border transition-colors sm:h-10 sm:w-10 ${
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
                <TechIcon name={pt.name} className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]" />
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
