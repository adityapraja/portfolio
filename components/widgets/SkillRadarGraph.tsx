"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PROJECTS, SKILLS, type SkillProof } from "@/lib/portfolio-data";
import { TechIcon } from "../ui/TechIcons";

type SectorId = "frontend" | "backend" | "databases" | "devops";

type Selection =
  | { kind: "sector"; id: SectorId }
  | { kind: "skill"; id: string }
  | { kind: "project"; id: string };

interface NodeCoord {
  x: number;
  y: number;
}

const SIZE = 640;
const CX = SIZE / 2;
const CY = SIZE / 2;
const INNER_R = 90;
const MID_R = 148;
const OUTER_R = 208;
const BEZEL_R = 264;
const CHASSIS_INNER_R = 276;
const CHASSIS_OUTER_R = 308;
const CHASSIS_MID_R = (CHASSIS_INNER_R + CHASSIS_OUTER_R) / 2;
const CHASSIS_WIDTH = CHASSIS_OUTER_R - CHASSIS_INNER_R;
const SECTOR_LABEL_R = CHASSIS_MID_R;

const WATCH_TICKS = Array.from({ length: 60 }, (_, i) => {
  const deg = i * 6 - 90;
  const rad = (deg * Math.PI) / 180;
  const isMajor = i % 5 === 0;
  const isCardinal = i % 15 === 0;
  const rIn = isCardinal ? BEZEL_R - 10 : isMajor ? BEZEL_R - 6 : BEZEL_R - 3;
  const rOut = BEZEL_R + (isCardinal ? 5 : isMajor ? 3 : 1);
  return {
    i,
    isMajor,
    isCardinal,
    x1: CX + rIn * Math.cos(rad),
    y1: CY + rIn * Math.sin(rad),
    x2: CX + rOut * Math.cos(rad),
    y2: CY + rOut * Math.sin(rad),
  };
});

const SECTORS: Array<{
  id: SectorId;
  code: string;
  label: string;
  skills: string[];
  startDeg: number;
  endDeg: number;
  reverseText?: boolean;
}> = [
    {
      id: "frontend",
      code: "01",
      label: "FRONTEND",
      skills: ["React", "Next.js", "TypeScript", "JavaScript"],
      startDeg: 194,
      endDeg: 258,
    },
    {
      id: "backend",
      code: "02",
      label: "BACKEND",
      skills: ["Node.js", "Express", "Python", "SQL"],
      startDeg: -78,
      endDeg: -14,
    },
    {
      id: "databases",
      code: "03",
      label: "DATABASES",
      skills: ["PostgreSQL", "MongoDB", "Redis"],
      startDeg: 14,
      endDeg: 76,
      reverseText: true,
    },
    {
      id: "devops",
      code: "04",
      label: "DEVOPS",
      skills: ["Docker", "GitHub Actions", "Linux", "Vercel"],
      startDeg: 104,
      endDeg: 168,
      reverseText: true,
    },
  ];

const PROJECT_TARGETS = [
  {
    id: "StudyForge",
    short: "SF",
    code: "PRJ_01",
    repoUrl: "https://github.com/adityapraja/StudyForge",
    caseStudyHref: "/projects/studyforge",
  },
  {
    id: "Capacity Connect",
    short: "CC",
    code: "PRJ_02",
    repoUrl: "https://github.com/adityapraja/capacity-connect",
    caseStudyHref: "/projects/capacity-connect",
  },
  {
    id: "Portfolio",
    short: "PF",
    code: "SYS_03",
    repoUrl: "https://github.com/adityapraja/portfolio",
  },
  {
    id: "Dotfiles",
    short: "DOT",
    code: "SYS_04",
    repoUrl: "https://github.com/adityapraja/dotfiles",
  },
  {
    id: "DSA",
    short: "DSA",
    code: "SYS_05",
    repoUrl: "https://github.com/adityapraja/DSA",
  },
] as const;

function polar(cx: number, cy: number, r: number, deg: number): NodeCoord {
  const rad = (deg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSectorArc(
  r: number,
  startDeg: number,
  endDeg: number,
  reverse = false
): string {
  const fromDeg = reverse ? endDeg : startDeg;
  const toDeg = reverse ? startDeg : endDeg;
  const a = polar(CX, CY, r, fromDeg);
  const b = polar(CX, CY, r, toDeg);
  const sweep = reverse ? 0 : 1;
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 0 ${sweep} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

function makeRadarCurve(a: NodeCoord, b: NodeCoord): string {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  // Pull midpoint subtly toward/around center so lines form sleek orbital arcs
  const dx = mx - CX;
  const dy = my - CY;
  const len = Math.hypot(dx, dy) || 1;
  const bend = len < 45 ? 42 : 18;
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

function pct(coord: number): string {
  // Round to 2 decimal places so SSR HTML and browser CSS precision never diverge during hydration
  return `${Math.round((coord / SIZE) * 10000) / 100}%`;
}

export function SkillRadarGraph({
  highlightedSkill,
  onClearHighlight,
}: {
  highlightedSkill?: string | null;
  onClearHighlight?: () => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const [hovered, setHovered] = useState<Selection | null>(null);
  const [pinned, setPinned] = useState<Selection | null>(null);
  const radarRef = useRef<HTMLDivElement | null>(null);
  const sweepRef = useRef<HTMLDivElement | null>(null);
  const glowRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const iconGlowRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const externalPin = useMemo<Selection | null>(() => {
    if (!highlightedSkill) return null;
    const match = SKILLS.find(
      (s) => s.name.toLowerCase() === highlightedSkill.toLowerCase()
    );
    return match ? { kind: "skill", id: match.name } : null;
  }, [highlightedSkill]);

  const activeNode = hovered ?? externalPin ?? pinned;
  const activePinned = externalPin ?? pinned;

  const { skillNodes, projectNodes, edges } = useMemo(() => {
    const skillByName = new Map(SKILLS.map((s) => [s.name, s]));
    const sNodes = new Map<
      string,
      NodeCoord & { skill: SkillProof; sectorId: SectorId; order: number; deg: number }
    >();
    let order = 0;
    for (const sector of SECTORS) {
      const count = sector.skills.length;
      sector.skills.forEach((skillName, idx) => {
        const skill = skillByName.get(skillName);
        if (!skill) return;
        const t = count <= 1 ? 0.5 : idx / (count - 1);
        const deg = sector.startDeg + t * (sector.endDeg - sector.startDeg);
        sNodes.set(skill.name, {
          ...polar(CX, CY, OUTER_R, deg),
          skill,
          sectorId: sector.id,
          order: order++,
          deg: ((deg % 360) + 360) % 360,
        });
      });
    }

    const pNodes = new Map<
      string,
      NodeCoord & { target: (typeof PROJECT_TARGETS)[number] }
    >();
    PROJECT_TARGETS.forEach((target, idx) => {
      const deg = -90 + idx * (360 / PROJECT_TARGETS.length);
      pNodes.set(target.id, { ...polar(CX, CY, INNER_R, deg), target });
    });

    const edgeList: Array<{
      id: string;
      skill: string;
      project: string;
      d: string;
      from: NodeCoord;
      to: NodeCoord;
    }> = [];

    SKILLS.forEach((skill) => {
      const from = sNodes.get(skill.name);
      if (!from) return;
      skill.projects.forEach((proj) => {
        const to = pNodes.get(proj);
        if (!to) return;
        edgeList.push({
          id: `${skill.name}->${proj}`,
          skill: skill.name,
          project: proj,
          d: makeRadarCurve(from, to),
          from,
          to,
        });
      });
    });

    return { skillNodes: sNodes, projectNodes: pNodes, edges: edgeList };
  }, []);

  const { activeSkills, activeProjects, activeSectors, activeEdges } = useMemo(() => {
    const sk = new Set<string>();
    const pr = new Set<string>();
    const sc = new Set<SectorId>();
    const ed = new Set<string>();

    if (!activeNode) {
      return { activeSkills: sk, activeProjects: pr, activeSectors: sc, activeEdges: ed };
    }

    if (activeNode.kind === "sector") {
      const sector = SECTORS.find((s) => s.id === activeNode.id);
      if (sector) {
        sc.add(sector.id);
        sector.skills.forEach((skillName) => {
          const skill = SKILLS.find((s) => s.name === skillName);
          if (!skill) return;
          sk.add(skill.name);
          skill.projects.forEach((p) => {
            pr.add(p);
            ed.add(`${skill.name}->${p}`);
          });
        });
      }
    } else if (activeNode.kind === "skill") {
      const skill = SKILLS.find((s) => s.name === activeNode.id);
      const sector = SECTORS.find((sec) => sec.skills.includes(activeNode.id));
      if (sector) sc.add(sector.id);
      if (skill) {
        sk.add(skill.name);
        skill.projects.forEach((p) => {
          pr.add(p);
          ed.add(`${skill.name}->${p}`);
        });
      }
    } else {
      pr.add(activeNode.id);
      SKILLS.filter((s) => s.projects.includes(activeNode.id)).forEach((s) => {
        sk.add(s.name);
        const sector = SECTORS.find((sec) => sec.skills.includes(s.name));
        if (sector) sc.add(sector.id);
        ed.add(`${s.name}->${activeNode.id}`);
      });
    }

    return { activeSkills: sk, activeProjects: pr, activeSectors: sc, activeEdges: ed };
  }, [activeNode]);

  const togglePin = (next: Selection) => {
    const wasExternal =
      externalPin?.kind === next.kind && externalPin.id === next.id;
    const isUnpin =
      wasExternal || (pinned?.kind === next.kind && pinned.id === next.id);

    if (highlightedSkill) onClearHighlight?.();
    setHovered(null);
    setPinned(isUnpin ? null : next);
  };

  const selectNode = (next: Selection) => {
    if (highlightedSkill) onClearHighlight?.();
    setHovered(null);
    setPinned(next);
  };

  const clearSelection = () => {
    if (highlightedSkill) onClearHighlight?.();
    setPinned(null);
    setHovered(null);
  };

  const inspector = useMemo(() => {
    if (!activeNode) return null;
    if (activeNode.kind === "skill") {
      const skill = SKILLS.find((s) => s.name === activeNode.id);
      if (!skill) return null;
      const sector = SECTORS.find((sec) => sec.skills.includes(skill.name));
      return {
        tag: sector?.label ?? skill.category.toUpperCase(),
        title: skill.name,
        body: skill.proof,
        items: skill.projects,
      };
    }
    if (activeNode.kind === "sector") {
      const sector = SECTORS.find((sec) => sec.id === activeNode.id);
      const list = sector?.skills ?? [];
      return {
        tag: `SECTOR ${sector?.code ?? ""}`.trim(),
        title: sector?.label ?? activeNode.id,
        body: `${list.length} technologies in ${activeNode.id}.`,
        items: list,
      };
    }
    const proj = PROJECTS.find((p) => p.name === activeNode.id);
    const target = PROJECT_TARGETS.find((t) => t.id === activeNode.id);
    const used = SKILLS.filter((s) => s.projects.includes(activeNode.id)).map((s) => s.name);
    return {
      tag: target?.code ?? "TARGET",
      title: activeNode.id,
      body: proj?.tagline ?? `${used.length} core tools connected to ${activeNode.id}.`,
      items: used,
      href: target?.repoUrl,
      caseStudyHref: "caseStudyHref" in (target ?? {}) ? (target as { caseStudyHref?: string }).caseStudyHref : undefined,
    };
  }, [activeNode]);

  const skillDegs = useMemo(
    () => Array.from(skillNodes.values(), ({ order, deg }) => ({ order, deg })),
    [skillNodes]
  );

  // Drive radar sweep rotation and synchronized outer icon glow in one paused-when-hidden RAF loop
  useEffect(() => {
    const clearGlows = () => {
      for (const el of glowRefs.current) {
        if (el) el.style.opacity = "0";
      }
      for (const el of iconGlowRefs.current) {
        if (el) el.style.filter = "";
      }
    };

    if (reduceMotion) {
      clearGlows();
      return;
    }

    const container = radarRef.current;
    if (!container) return;

    const SWEEP_PERIOD_MS = 8500;
    let rafId = 0;
    let inView = true;
    let running = false;
    let elapsedMs = 0;
    let lastTs = 0;

    const tick = (now: number) => {
      if (!lastTs) lastTs = now;
      const dt = Math.min(now - lastTs, 100);
      lastTs = now;
      elapsedMs = (elapsedMs + dt) % SWEEP_PERIOD_MS;

      const sweepDeg = (elapsedMs / SWEEP_PERIOD_MS) * 360;
      if (sweepRef.current) {
        sweepRef.current.style.transform = `rotate(${sweepDeg.toFixed(2)}deg)`;
      }

      // 0deg sweep puts the conic-gradient leading edge at 12 o'clock (polar -90deg / 270deg).
      const beamPolarDeg = (((sweepDeg - 90) % 360) + 360) % 360;

      for (const { order, deg } of skillDegs) {
        const lag = (((beamPolarDeg - deg) % 360) + 360) % 360;
        let intensity = 0;
        if (lag >= 352) {
          intensity = Math.pow(1 - (360 - lag) / 8, 2) * 0.7;
        } else if (lag <= 56) {
          intensity = Math.pow(1 - lag / 56, 1.5);
        }

        const glowEl = glowRefs.current[order];
        if (glowEl) {
          glowEl.style.opacity = intensity > 0.01 ? (intensity * 0.85).toFixed(3) : "0";
        }

        const iconEl = iconGlowRefs.current[order];
        if (iconEl) {
          iconEl.style.filter =
            intensity > 0.04
              ? `drop-shadow(0 0 6px rgba(var(--primary-rgb, 255, 90, 54), ${(intensity * 0.85).toFixed(2)}))`
              : "";
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const syncRunState = () => {
      const shouldRun = inView && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(rafId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncRunState();
      },
      { rootMargin: "100px" }
    );
    observer.observe(container);
    document.addEventListener("visibilitychange", syncRunState);
    syncRunState();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncRunState);
      clearGlows();
    };
  }, [reduceMotion, skillDegs]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Open Circular Watch-Bezel Radar Canvas with Thick Modern Body */}
      <div
        ref={radarRef}
        onClick={clearSelection}
        onKeyDown={(e) => {
          if (e.key === "Escape" && (pinned || externalPin || hovered)) {
            e.stopPropagation();
            clearSelection();
          }
        }}
        className="relative mx-auto aspect-square w-full max-w-[600px] overflow-visible"
      >
        {/* Layer 0: Recessed Dark Dial Well */}
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="radar-dial-recess" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#0D0D12" />
              <stop offset="78%" stopColor="#08080B" />
              <stop offset="100%" stopColor="#040406" />
            </radialGradient>
          </defs>
          <circle
            cx={CX}
            cy={CY}
            r={CHASSIS_INNER_R}
            fill="url(#radar-dial-recess)"
          />
        </svg>

        {/* Layer 10: Rotating Radar Light Cone + Leading Sweep Line confined inside BEZEL_R (264/320 -> inset 8.75%) */}
        {!reduceMotion && (
          <div
            ref={sweepRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-[8.75%] z-10 transform-gpu rounded-full will-change-transform"
            style={{
              background:
                "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 296deg, rgba(var(--primary-rgb, 255, 90, 54), 0.02) 314deg, rgba(var(--primary-rgb, 255, 90, 54), 0.11) 342deg, rgba(var(--primary-rgb, 255, 90, 54), 0.28) 360deg)",
            }}
          >
            {/* Bright Leading Radar Light Beam */}
            <div
              className="absolute top-0 left-1/2 h-1/2 w-[1.5px] -translate-x-1/2"
              style={{
                background:
                  "linear-gradient(to top, rgba(var(--primary-rgb, 255, 90, 54), 0.92), rgba(var(--primary-rgb, 255, 90, 54), 0.35))",
                boxShadow: "0 0 10px rgba(var(--primary-rgb, 255, 90, 54), 0.75)",
              }}
            />
          </div>
        )}

        {/* Layer 15: Thick Modern Watch Chassis Body, Orange Bezel, Curved Sector Text & Traces */}
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="pointer-events-none absolute inset-0 z-[15] h-full w-full"
        >
          <defs>
            <linearGradient id="watch-chassis-metal" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#1E1E26" />
              <stop offset="45%" stopColor="#101015" />
              <stop offset="100%" stopColor="#191920" />
            </linearGradient>
            {SECTORS.map((sector) => (
              <path
                key={`arc-${sector.id}`}
                id={`radar-sector-arc-${sector.id}`}
                d={describeSectorArc(
                  SECTOR_LABEL_R,
                  sector.startDeg,
                  sector.endDeg,
                  Boolean(sector.reverseText)
                )}
              />
            ))}
          </defs>

          {/* Thick Modern Watch Chassis Body Ring */}
          <circle
            cx={CX}
            cy={CY}
            r={CHASSIS_MID_R}
            fill="none"
            stroke="url(#watch-chassis-metal)"
            strokeWidth={CHASSIS_WIDTH}
          />
          {/* Machined Outer Rim + Accent Hairline */}
          <circle
            cx={CX}
            cy={CY}
            r={CHASSIS_OUTER_R}
            fill="none"
            stroke="#3F3F46"
            strokeWidth={1.6}
          />
          <circle
            cx={CX}
            cy={CY}
            r={CHASSIS_OUTER_R + 3}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={0.9}
            strokeOpacity={0.35}
          />
          {/* Inner Bezel Step */}
          <circle
            cx={CX}
            cy={CY}
            r={CHASSIS_INNER_R}
            fill="none"
            stroke="#27272A"
            strokeWidth={1.5}
          />

          {/* Glowing Orange Radar Bezel Outline */}
          <circle
            cx={CX}
            cy={CY}
            r={BEZEL_R}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={1.6}
            strokeOpacity={0.9}
            style={{
              filter: "drop-shadow(0 0 6px rgba(var(--primary-rgb, 255, 90, 54), 0.45))",
            }}
          />

          {/* 60 Watch-Dial Graduation Ticks around the Orange Bezel */}
          {WATCH_TICKS.map((tick) => (
            <line
              key={tick.i}
              x1={tick.x1.toFixed(1)}
              y1={tick.y1.toFixed(1)}
              x2={tick.x2.toFixed(1)}
              y2={tick.y2.toFixed(1)}
              stroke="var(--primary)"
              strokeWidth={tick.isCardinal ? 1.8 : tick.isMajor ? 1.2 : 0.75}
              strokeOpacity={tick.isCardinal ? 0.95 : tick.isMajor ? 0.65 : 0.32}
            />
          ))}

          {/* Inner Concentric Radar Range Rings */}
          {[INNER_R, MID_R, OUTER_R].map((r, i) => (
            <circle
              key={r}
              cx={CX}
              cy={CY}
              r={r}
              fill="none"
              stroke="#27272A"
              strokeWidth={i === 0 || i === 2 ? 1.1 : 0.8}
              strokeDasharray={i === 1 ? "4 5" : undefined}
              strokeOpacity={0.8}
            />
          ))}

          {/* Crosshair Axes bounded inside the Watch Bezel */}
          <line x1={CX} y1={CX - BEZEL_R} x2={CX} y2={CX + BEZEL_R} stroke="#27272A" strokeOpacity="0.6" strokeWidth="0.9" />
          <line x1={CY - BEZEL_R} y1={CY} x2={CY + BEZEL_R} y2={CY} stroke="#27272A" strokeOpacity="0.6" strokeWidth="0.9" />

          {/* Resting Edges */}
          {edges.map((edge) => (
            <path
              key={`rest:${edge.id}`}
              d={edge.d}
              fill="none"
              stroke="#3F3F46"
              strokeWidth={0.95}
              strokeOpacity={activeNode ? 0.12 : 0.4}
            />
          ))}

          {/* Glowing Active Constellation Traces */}
          <AnimatePresence>
            {edges
              .filter((e) => activeEdges.has(e.id))
              .map((edge) => {
                const color =
                  activeNode?.kind === "project" ? "var(--accent)" : "var(--primary)";
                return (
                  <motion.g
                    key={edge.id}
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.18 }}
                  >
                    <motion.path
                      d={edge.d}
                      fill="none"
                      stroke={color}
                      strokeWidth={1.8}
                      strokeOpacity={0.9}
                      initial={reduceMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeOut" }}
                    />
                    <path
                      d={edge.d}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={1.3}
                      strokeDasharray="5 16"
                      strokeOpacity={0.85}
                      className="animate-circuit-flow"
                    />
                    <rect
                      x={edge.from.x - 2.5}
                      y={edge.from.y - 2.5}
                      width={5}
                      height={5}
                      fill={color}
                    />
                    <rect
                      x={edge.to.x - 2.5}
                      y={edge.to.y - 2.5}
                      width={5}
                      height={5}
                      fill={color}
                    />
                  </motion.g>
                );
              })}
          </AnimatePresence>

          {/* Curved Sector Labels Engraved Along the Bezel Circumference */}
          {SECTORS.map((sector) => {
            const isActive = activeSectors.has(sector.id);
            return (
              <g
                key={sector.id}
                role="button"
                tabIndex={0}
                aria-label={`${sector.label} sector`}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") {
                    setHovered({ kind: "sector", id: sector.id });
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") setHovered(null);
                }}
                onFocus={() => setHovered({ kind: "sector", id: sector.id })}
                onBlur={() => setHovered(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  togglePin({ kind: "sector", id: sector.id });
                  if (e.detail > 0) (e.currentTarget as SVGGElement).blur();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    togglePin({ kind: "sector", id: sector.id });
                  }
                }}
                className="pointer-events-auto cursor-pointer outline-none"
              >
                {/* Wide invisible arc hit-area along the bezel */}
                <path
                  d={describeSectorArc(
                    SECTOR_LABEL_R,
                    sector.startDeg,
                    sector.endDeg,
                    Boolean(sector.reverseText)
                  )}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={30}
                  style={{ pointerEvents: "stroke" }}
                />
                <text
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="monospace"
                  letterSpacing="2.4"
                  dominantBaseline="central"
                  fill={isActive ? "var(--primary)" : "#A1A1AA"}
                  className="select-none transition-colors"
                >
                  <textPath
                    href={`#radar-sector-arc-${sector.id}`}
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    {sector.code} · {sector.label}
                  </textPath>
                </text>
              </g>
            );
          })}
        </svg>

        {/* Center Core Crosshair Node (click resets selection) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            clearSelection();
            if (e.detail > 0) e.currentTarget.blur();
          }}
          aria-label="Reset radar selection"
          title={activePinned ? "Reset radar selection" : "Radar center"}
          className={`absolute top-1/2 left-1/2 z-20 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center border bg-[#0A0A0C] transition-colors outline-none focus-visible:ring-1 focus-visible:ring-primary ${
            activePinned
              ? "cursor-pointer border-primary/70 hover:border-primary"
              : "pointer-events-none border-[#27272A]"
          }`}
        >
          <span className="h-1.5 w-1.5 bg-primary" />
        </button>

        {/* Inner Ring: Proof Targets */}
        {Array.from(projectNodes.values()).map(({ x, y, target }) => {
          const isSelected = activeProjects.has(target.id);
          const isFocus =
            activeNode?.kind === "project" && activeNode.id === target.id;
          const isPinned =
            activePinned?.kind === "project" && activePinned.id === target.id;
          const dimmed = Boolean(activeNode) && !isSelected;

          return (
            <motion.button
              key={target.id}
              type="button"
              aria-pressed={isPinned}
              aria-label={`Inspect ${target.id} project`}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") {
                  setHovered({ kind: "project", id: target.id });
                }
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setHovered(null);
              }}
              onFocus={() => setHovered({ kind: "project", id: target.id })}
              onBlur={() => setHovered(null)}
              onClick={(e) => {
                e.stopPropagation();
                togglePin({ kind: "project", id: target.id });
                if (e.detail > 0) e.currentTarget.blur();
              }}
              whileTap={reduceMotion ? undefined : { scale: 0.95 }}
              style={{
                left: pct(x),
                top: pct(y),
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer border px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-wider whitespace-nowrap uppercase transition-all outline-none focus-visible:ring-1 focus-visible:ring-accent sm:px-2.5 sm:py-1 sm:text-[10px] ${
                isFocus
                  ? "z-35 border-accent bg-accent text-[#0A0A0C] shadow-[0_0_18px_rgba(var(--accent-rgb,117,106,159),0.45)]"
                  : isSelected
                    ? "z-25 border-accent bg-[#0A0A0C] text-white"
                    : dimmed
                      ? "z-20 border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] opacity-35 hover:opacity-100"
                      : "z-20 border-[#27272A] bg-[#0A0A0C] text-zinc-200 hover:z-30 hover:border-accent"
              }`}
            >
              <span className="sm:hidden">{target.short}</span>
              <span className="hidden sm:inline">{target.id}</span>
            </motion.button>
          );
        })}

        {/* Outer Ring: 15 Icon-Only Technology Nodes with subtle float & hover name */}
        {Array.from(skillNodes.values()).map(({ x, y, skill, order }) => {
          const isSelected = activeSkills.has(skill.name);
          const isFocus =
            activeNode?.kind === "skill" && activeNode.id === skill.name;
          const isPinned =
            activePinned?.kind === "skill" && activePinned.id === skill.name;
          const dimmed = Boolean(activeNode) && !isSelected;
          const labelBelow = y < CY - 140;

          return (
            <div
              key={skill.name}
              style={{
                left: pct(x),
                top: pct(y),
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${isFocus ? "z-30" : isSelected ? "z-25" : "z-20 hover:z-30"
                }`}
            >
              <motion.button
                type="button"
                aria-pressed={isPinned}
                aria-label={`${skill.name} (${skill.category})`}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") {
                    setHovered({ kind: "skill", id: skill.name });
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") setHovered(null);
                }}
                onFocus={() => setHovered({ kind: "skill", id: skill.name })}
                onBlur={() => setHovered(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  togglePin({ kind: "skill", id: skill.name });
                  if (e.detail > 0) e.currentTarget.blur();
                }}
                animate={
                  reduceMotion || isFocus
                    ? { y: 0 }
                    : { y: [-2.5, 2.5, -2.5] }
                }
                whileHover={reduceMotion ? undefined : { scale: 1.14, y: -3 }}
                whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                transition={{
                  y: {
                    duration: 3.1 + (order % 4) * 0.45,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: (order % 5) * 0.22,
                  },
                  scale: { type: "spring", stiffness: 420, damping: 24 },
                }}
                className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center border font-mono transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-10 sm:w-10 ${isFocus
                  ? "border-primary bg-primary text-[#0A0A0C] shadow-[0_0_20px_rgba(var(--primary-rgb,255,90,54),0.5)]"
                  : isSelected
                    ? "border-primary/80 bg-[#0A0A0C] text-primary"
                    : dimmed
                      ? "border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] opacity-30 hover:opacity-100"
                      : "border-[#27272A] bg-[#0A0A0C] text-zinc-200 hover:border-primary hover:text-primary"
                  }`}
              >
                <span
                  ref={(el) => {
                    glowRefs.current[order] = el;
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-px border border-primary/80 opacity-0"
                  style={{
                    boxShadow:
                      "0 0 12px rgba(var(--primary-rgb, 255, 90, 54), 0.55), inset 0 0 7px rgba(var(--primary-rgb, 255, 90, 54), 0.22)",
                  }}
                />
                <span
                  ref={(el) => {
                    iconGlowRefs.current[order] = el;
                  }}
                  className="relative flex items-center justify-center"
                >
                  <TechIcon name={skill.name} className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                </span>

                {/* Hover / Focus Name Tooltip */}
                <span
                  className={`pointer-events-none absolute left-1/2 z-40 -translate-x-1/2 border border-[#27272A] bg-[#0A0A0C]/95 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white transition-all duration-150 ${labelBelow ? "top-full mt-1.5" : "bottom-full mb-1.5"
                    } ${isFocus
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                    }`}
                >
                  {skill.name}
                </span>
              </motion.button>
            </div>
          );
        })}
      </div>

      {/* Mobile Project Callout Strip (avoids inner-ring label crowding on phones) */}
      <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-1.5 sm:hidden">
        {PROJECT_TARGETS.map((target) => {
          const isSelected = activeProjects.has(target.id);
          const isFocus =
            activeNode?.kind === "project" && activeNode.id === target.id;
          const isPinned =
            activePinned?.kind === "project" && activePinned.id === target.id;
          const dimmed = Boolean(activeNode) && !isSelected;

          return (
            <button
              key={target.id}
              type="button"
              aria-pressed={isPinned}
              onClick={(e) => {
                togglePin({ kind: "project", id: target.id });
                if (e.detail > 0) e.currentTarget.blur();
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 border px-2 py-1 font-mono text-[10px] font-semibold tracking-wider transition-all ${isFocus
                ? "border-accent bg-accent text-[#0A0A0C]"
                : isSelected
                  ? "border-accent bg-[#0A0A0C] text-white"
                  : dimmed
                    ? "border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] opacity-40"
                    : "border-[#27272A] bg-[#0A0A0C] text-zinc-200 hover:border-accent"
                }`}
            >
              <span
                className={
                  isFocus
                    ? "text-[#0A0A0C]/75"
                    : isSelected
                      ? "text-accent"
                      : "text-[#A1A1AA]"
                }
              >
                {target.short}
              </span>
              <span className="uppercase">{target.id}</span>
            </button>
          );
        })}
      </div>

      {/* Minimal Proof Readout Line */}
      <div className="mx-auto w-full max-w-3xl border-t border-[#27272A] pt-3.5 font-mono text-xs">
        {inspector ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold text-primary">
                  [{inspector.tag}]
                </span>
                <span className="font-display text-sm font-bold text-white">
                  {inspector.title}
                </span>
                {inspector.caseStudyHref && (
                  <Link
                    href={inspector.caseStudyHref}
                    className="text-[10px] font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    case study →
                  </Link>
                )}
                {inspector.href && (
                  <a
                    href={inspector.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-[#A1A1AA] hover:text-white"
                  >
                    repo ↗
                  </a>
                )}
                {(pinned || externalPin) && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="cursor-pointer text-[10px] text-[#71717A] transition-colors hover:text-white"
                  >
                    [reset]
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#A1A1AA]">{inspector.body}</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {inspector.items.map((item) => {
                const targetKind: Selection["kind"] =
                  activeNode?.kind === "skill" ? "project" : "skill";
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => selectNode({ kind: targetKind, id: item })}
                    className="cursor-pointer border border-[#27272A] bg-[#0A0A0C] px-2 py-0.5 text-[10px] text-zinc-200 transition-colors hover:border-primary hover:text-primary"
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
            <span>
              Hover or tap any node to inspect stack links.
            </span>
            <span className="text-[#71717A]">
              {SKILLS.length} skills · {PROJECT_TARGETS.length} targets
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
