"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PROFILE, PROJECTS, SKILLS, type SkillProof } from "@/lib/portfolio-data";
import { TechIcon } from "../ui/TechIcons";

type NodeKind = "domain" | "skill" | "project";

interface GraphNodeSelection {
  kind: NodeKind;
  id: string;
}

interface EdgePath {
  id: string;
  fromKind: NodeKind;
  fromId: string;
  toKind: NodeKind;
  toId: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tier: "left" | "right";
}

const DOMAINS: Array<{ id: SkillProof["category"]; code: string; label: string }> = [
  { id: "Languages", code: "01", label: "Languages" },
  { id: "Frameworks", code: "02", label: "Frameworks" },
  { id: "Databases", code: "03", label: "Databases" },
  { id: "Infrastructure", code: "04", label: "Infrastructure" },
];

const STUDYFORGE = PROJECTS.find((p) => p.id === "studyforge");
const CAPACITY_CONNECT = PROJECTS.find((p) => p.id === "capacity-connect");

const PROJECT_NODES: Array<{
  id: string;
  code: string;
  subtitle: string;
  href: string;
  liveUrl?: string;
  caseStudyHref?: string;
}> = [
  {
    id: "StudyForge",
    code: STUDYFORGE?.code ?? "PRJ_01",
    subtitle: "React · Express · Postgres · Docker",
    href: STUDYFORGE?.repoUrl ?? "https://github.com/adityapraja/StudyForge",
    liveUrl: STUDYFORGE?.liveUrl,
    caseStudyHref: "/projects/studyforge",
  },
  {
    id: "Capacity Connect",
    code: CAPACITY_CONNECT?.code ?? "PRJ_02",
    subtitle: "Next.js · MERN · Redis · CI",
    href: CAPACITY_CONNECT?.repoUrl ?? "https://github.com/adityapraja/capacity-connect",
    liveUrl: CAPACITY_CONNECT?.liveUrl,
    caseStudyHref: "/projects/capacity-connect",
  },
  {
    id: "Portfolio",
    code: "SYS_03",
    subtitle: "Next.js 16 · TS · Motion",
    href: "https://github.com/adityapraja/portfolio",
    liveUrl: "https://adityapraja.in",
  },
  {
    id: "Dotfiles",
    code: "SYS_04",
    subtitle: "Arch Linux · Shell · Tooling",
    href: "https://github.com/adityapraja/dotfiles",
  },
  {
    id: "DSA",
    code: "SYS_05",
    subtitle: "Python · Algorithms",
    href: "https://github.com/adityapraja/DSA",
  },
];

function makeCurve(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  const c1x = x1 + dx * 0.52;
  const c2x = x2 - dx * 0.52;
  return `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`;
}

export function SkillGraph({
  highlightedSkill,
  onClearHighlight,
}: {
  highlightedSkill: string | null;
  onClearHighlight: () => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [edges, setEdges] = useState<EdgePath[]>([]);
  const [boxSize, setBoxSize] = useState({ width: 0, height: 0 });
  const [hovered, setHovered] = useState<GraphNodeSelection | null>(null);
  const [pinned, setPinned] = useState<GraphNodeSelection | null>(null);

  // Sync external highlightedSkill from ProjectsSection clicks
  const externalPin = useMemo<GraphNodeSelection | null>(() => {
    if (!highlightedSkill) return null;
    const match = SKILLS.find(
      (s) => s.name.toLowerCase() === highlightedSkill.toLowerCase()
    );
    return match ? { kind: "skill", id: match.name } : null;
  }, [highlightedSkill]);

  const activeNode = useMemo<GraphNodeSelection | null>(
    () => hovered ?? pinned ?? externalPin ?? null,
    [hovered, pinned, externalPin]
  );

  const setNodeRef = (key: string) => (el: HTMLButtonElement | null) => {
    if (el) nodeRefs.current.set(key, el);
    else nodeRefs.current.delete(key);
  };

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;

    const computeEdges = () => {
      rafId = 0;
      const box = container.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;

      setBoxSize({ width: box.width, height: box.height });
      const nextEdges: EdgePath[] = [];

      // Left tier: Domain -> Skill
      SKILLS.forEach((skill) => {
        const fromEl = nodeRefs.current.get(`domain:${skill.category}`);
        const toEl = nodeRefs.current.get(`skill:${skill.name}`);
        if (!fromEl || !toEl) return;

        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const x1 = r1.right - box.left;
        const y1 = r1.top + r1.height / 2 - box.top;
        const x2 = r2.left - box.left;
        const y2 = r2.top + r2.height / 2 - box.top;

        nextEdges.push({
          id: `d:${skill.category}->s:${skill.name}`,
          fromKind: "domain",
          fromId: skill.category,
          toKind: "skill",
          toId: skill.name,
          d: makeCurve(x1, y1, x2, y2),
          x1,
          y1,
          x2,
          y2,
          tier: "left",
        });
      });

      // Right tier: Skill -> Project
      SKILLS.forEach((skill) => {
        const fromEl = nodeRefs.current.get(`skill:${skill.name}`);
        if (!fromEl) return;
        const r1 = fromEl.getBoundingClientRect();
        const x1 = r1.right - box.left;
        const y1 = r1.top + r1.height / 2 - box.top;

        skill.projects.forEach((proj) => {
          const toEl = nodeRefs.current.get(`project:${proj}`);
          if (!toEl) return;
          const r2 = toEl.getBoundingClientRect();
          const x2 = r2.left - box.left;
          const y2 = r2.top + r2.height / 2 - box.top;

          nextEdges.push({
            id: `s:${skill.name}->p:${proj}`,
            fromKind: "skill",
            fromId: skill.name,
            toKind: "project",
            toId: proj,
            d: makeCurve(x1, y1, x2, y2),
            x1,
            y1,
            x2,
            y2,
            tier: "right",
          });
        });
      });

      setEdges(nextEdges);
    };

    const scheduleCompute = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(computeEdges);
      }
    };

    computeEdges();
    const observer = new ResizeObserver(scheduleCompute);
    observer.observe(container);
    if (gridRef.current) observer.observe(gridRef.current);

    let disposed = false;
    document.fonts?.ready.then(() => {
      if (!disposed) scheduleCompute();
    });
    document.fonts?.addEventListener?.("loadingdone", scheduleCompute);
    window.addEventListener("resize", scheduleCompute);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", scheduleCompute);
      window.removeEventListener("resize", scheduleCompute);
    };
  }, []);

  // Compute highlighted nodes & active edges for current hover/pin selection
  const { activeDomains, activeSkills, activeProjects, activeEdgeIds } =
    useMemo(() => {
      const doms = new Set<string>();
      const skls = new Set<string>();
      const prjs = new Set<string>();
      const eIds = new Set<string>();

      if (!activeNode) {
        return {
          activeDomains: doms,
          activeSkills: skls,
          activeProjects: prjs,
          activeEdgeIds: eIds,
        };
      }

      if (activeNode.kind === "domain") {
        doms.add(activeNode.id);
        SKILLS.forEach((s) => {
          if (s.category === activeNode.id) {
            skls.add(s.name);
            eIds.add(`d:${s.category}->s:${s.name}`);
            s.projects.forEach((p) => {
              prjs.add(p);
              eIds.add(`s:${s.name}->p:${p}`);
            });
          }
        });
      } else if (activeNode.kind === "skill") {
        const skill = SKILLS.find((s) => s.name === activeNode.id);
        if (skill) {
          doms.add(skill.category);
          skls.add(skill.name);
          eIds.add(`d:${skill.category}->s:${skill.name}`);
          skill.projects.forEach((p) => {
            prjs.add(p);
            eIds.add(`s:${skill.name}->p:${p}`);
          });
        }
      } else {
        prjs.add(activeNode.id);
        SKILLS.forEach((s) => {
          if (s.projects.includes(activeNode.id)) {
            skls.add(s.name);
            doms.add(s.category);
            eIds.add(`d:${s.category}->s:${s.name}`);
            eIds.add(`s:${s.name}->p:${activeNode.id}`);
          }
        });
      }

      return {
        activeDomains: doms,
        activeSkills: skls,
        activeProjects: prjs,
        activeEdgeIds: eIds,
      };
    }, [activeNode]);

  const handleTogglePin = (node: GraphNodeSelection) => {
    onClearHighlight();
    setPinned((prev) =>
      prev && prev.kind === node.kind && prev.id === node.id ? null : node
    );
  };

  // Build telemetry inspector payload
  const inspector = useMemo(() => {
    if (!activeNode) return null;
    if (activeNode.kind === "skill") {
      const skill = SKILLS.find((s) => s.name === activeNode.id);
      if (!skill) return null;
      return {
        badge: `SKILL // ${skill.category.toUpperCase()}`,
        title: skill.name,
        body: skill.proof,
        links: skill.projects.map((p) => {
          const found = PROJECT_NODES.find((pn) => pn.id === p);
          return {
            label: p,
            href: found?.caseStudyHref ?? found?.liveUrl ?? found?.href ?? PROFILE.github,
            internal: Boolean(found?.caseStudyHref),
          };
        }),
      };
    }
    if (activeNode.kind === "domain") {
      const skillsInDomain = SKILLS.filter((s) => s.category === activeNode.id);
      return {
        badge: `DOMAIN // ${skillsInDomain.length} MODULES`,
        title: activeNode.id,
        body: `Verified across ${skillsInDomain.map((s) => s.name).join(", ")}.`,
        links: Array.from(activeProjects).map((p) => {
          const found = PROJECT_NODES.find((pn) => pn.id === p);
          return {
            label: p,
            href: found?.caseStudyHref ?? found?.liveUrl ?? found?.href ?? PROFILE.github,
            internal: Boolean(found?.caseStudyHref),
          };
        }),
      };
    }
    const projNode = PROJECT_NODES.find((p) => p.id === activeNode.id);
    const matchedProject = PROJECTS.find(
      (p) => p.name.toLowerCase() === activeNode.id.toLowerCase()
    );
    return {
      badge: `${projNode?.code ?? "PRJ"} // ${activeSkills.size} LINKED TECHNOLOGIES`,
      title: activeNode.id,
      body:
        matchedProject?.tagline ??
        projNode?.subtitle ??
        "Linked engineering repository.",
      links: [
        ...(projNode?.caseStudyHref
          ? [{ label: "Case Study", href: projNode.caseStudyHref, internal: true }]
          : []),
        ...(projNode?.liveUrl
          ? [{ label: "Live Demo", href: projNode.liveUrl, internal: false }]
          : []),
        ...(projNode?.href
          ? [{ label: "GitHub Source", href: projNode.href, internal: false }]
          : []),
      ],
    };
  }, [activeNode, activeProjects, activeSkills]);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex items-center justify-between font-mono text-[10px] font-semibold text-[#71717A] md:hidden">
        <span>← swipe graph horizontally</span>
        <span>tap any node →</span>
      </div>

      {/* Circuit Graph Canvas (horizontally scrollable on narrow screens) */}
      <div className="overflow-x-auto border border-[#27272A] bg-[#0A0A0C]">
        <div ref={containerRef} className="relative min-w-[680px] p-5 sm:p-6">
          {/* Subtle coordinate background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "linear-gradient(to right, #27272A 1px, transparent 1px), linear-gradient(to bottom, #27272A 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          {/* SVG Wiring Overlay (subtle resting topology + bright animated traces on hover/click) */}
          {boxSize.width > 0 && (
            <svg
              aria-hidden="true"
              width={boxSize.width}
              height={boxSize.height}
              viewBox={`0 0 ${boxSize.width} ${boxSize.height}`}
              className="pointer-events-none absolute inset-0 z-10"
            >
              {edges.map((edge) => (
                <path
                  key={`base:${edge.id}`}
                  d={edge.d}
                  fill="none"
                  stroke="#3F3F46"
                  strokeWidth={1}
                  strokeOpacity={activeNode ? 0.14 : 0.45}
                />
              ))}

              <AnimatePresence>
                {edges
                  .filter((e) => activeEdgeIds.has(e.id))
                  .map((edge) => {
                    const color = edge.tier === "left" ? "var(--primary)" : "var(--accent)";
                    return (
                      <motion.g
                        key={edge.id}
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      >
                        <motion.path
                          d={edge.d}
                          fill="none"
                          stroke={color}
                          strokeWidth={1.75}
                          strokeOpacity={0.9}
                          style={{ filter: `drop-shadow(0 0 3px ${color})` }}
                          initial={reduceMotion ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{
                            duration: reduceMotion ? 0 : 0.32,
                            ease: "easeOut",
                          }}
                        />
                        <path
                          d={edge.d}
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={1.5}
                          strokeDasharray="6 18"
                          strokeOpacity={0.85}
                          className="animate-circuit-flow"
                        />
                        <rect
                          x={edge.x1 - 2.5}
                          y={edge.y1 - 2.5}
                          width={5}
                          height={5}
                          fill={color}
                        />
                        <rect
                          x={edge.x2 - 2.5}
                          y={edge.y2 - 2.5}
                          width={5}
                          height={5}
                          fill={color}
                        />
                      </motion.g>
                    );
                  })}
              </AnimatePresence>
            </svg>
          )}

          {/* 3-Column Interactive Node Layout */}
          <div
            ref={gridRef}
            className="relative z-20 grid grid-cols-[170px_minmax(205px,1fr)_195px] items-center gap-12 sm:grid-cols-[185px_minmax(220px,1fr)_210px] lg:gap-20"
          >
            {/* Column 1: Domains */}
            <div className="flex flex-col gap-6">
              <div className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                01 {"//"} DOMAINS
              </div>
              {DOMAINS.map((dom) => {
                const isSelected = activeDomains.has(dom.id);
                const isFocus =
                  activeNode?.kind === "domain" && activeNode.id === dom.id;
                const dimmed = Boolean(activeNode) && !isSelected;

                return (
                  <motion.button
                    key={dom.id}
                    ref={setNodeRef(`domain:${dom.id}`)}
                    type="button"
                    onMouseEnter={() =>
                      setHovered({ kind: "domain", id: dom.id })
                    }
                    onMouseLeave={() => setHovered(null)}
                    onClick={() =>
                      handleTogglePin({ kind: "domain", id: dom.id })
                    }
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 28 }
                    }
                    className={`flex cursor-pointer items-center justify-between border px-3.5 py-3 text-left font-mono text-xs font-semibold transition-all ${
                      isFocus
                        ? "border-primary bg-primary/15 text-white shadow-[0_0_20px_rgba(var(--primary-rgb,255,90,54),0.2)]"
                        : isSelected
                          ? "border-primary/60 bg-[#0A0A0C] text-white"
                          : dimmed
                            ? "border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] opacity-35 hover:opacity-100"
                            : "border-[#27272A] bg-[#0A0A0C] text-zinc-200 hover:border-primary/60"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-primary">{dom.code}</span>
                      <span>{dom.label}</span>
                    </span>
                    <span
                      className={`h-1.5 w-1.5 ${
                        isSelected ? "bg-primary" : "bg-[#27272A]"
                      }`}
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Column 2: Skills */}
            <div className="mx-auto flex w-full max-w-[230px] flex-col gap-1.5">
              <div className="mb-1 text-center font-mono text-[10px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                02 {"//"} TECHNOLOGIES
              </div>
              {SKILLS.map((skill) => {
                const isSelected = activeSkills.has(skill.name);
                const isFocus =
                  activeNode?.kind === "skill" && activeNode.id === skill.name;
                const dimmed = Boolean(activeNode) && !isSelected;

                return (
                  <motion.button
                    key={skill.name}
                    ref={setNodeRef(`skill:${skill.name}`)}
                    type="button"
                    onMouseEnter={() =>
                      setHovered({ kind: "skill", id: skill.name })
                    }
                    onMouseLeave={() => setHovered(null)}
                    onClick={() =>
                      handleTogglePin({ kind: "skill", id: skill.name })
                    }
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 28 }
                    }
                    className={`flex cursor-pointer items-center justify-between border px-3 py-1.5 font-mono text-xs font-semibold transition-all ${
                      isFocus
                        ? "border-primary bg-primary text-[#0A0A0C]"
                        : isSelected
                          ? "border-primary/65 bg-primary/12 text-white"
                          : dimmed
                            ? "border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] opacity-35 hover:opacity-100"
                            : "border-[#27272A] bg-[#0A0A0C] text-zinc-200 hover:border-primary/60"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <TechIcon name={skill.name} className="h-4 w-4 shrink-0" />
                      <span className="whitespace-nowrap">{skill.name}</span>
                    </span>
                    <span
                      className={`text-[10px] ${
                        isFocus
                          ? "text-[#0A0A0C]"
                          : isSelected
                            ? "text-primary"
                            : "text-zinc-600"
                      }`}
                    >
                      {skill.projects.length}x
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Column 3: Proof / Repositories */}
            <div className="flex flex-col gap-5">
              <div className="text-right font-mono text-[10px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                03 {"//"} PROOF TARGETS
              </div>
              {PROJECT_NODES.map((proj) => {
                const isSelected = activeProjects.has(proj.id);
                const isFocus =
                  activeNode?.kind === "project" && activeNode.id === proj.id;
                const dimmed = Boolean(activeNode) && !isSelected;

                return (
                  <motion.button
                    key={proj.id}
                    ref={setNodeRef(`project:${proj.id}`)}
                    type="button"
                    onMouseEnter={() =>
                      setHovered({ kind: "project", id: proj.id })
                    }
                    onMouseLeave={() => setHovered(null)}
                    onClick={() =>
                      handleTogglePin({ kind: "project", id: proj.id })
                    }
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 28 }
                    }
                    className={`flex cursor-pointer flex-col gap-1 border px-3.5 py-2.5 text-left transition-all ${
                      isFocus
                        ? "border-accent bg-accent/20 text-white shadow-[0_0_20px_rgba(var(--accent-rgb,117,106,159),0.25)]"
                        : isSelected
                          ? "border-accent/70 bg-[#0A0A0C] text-white"
                          : dimmed
                            ? "border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] opacity-35 hover:opacity-100"
                            : "border-[#27272A] bg-[#0A0A0C] text-zinc-200 hover:border-accent/70"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] font-semibold">
                      <span className="text-accent">{proj.code}</span>
                      <span
                        className={`h-1.5 w-1.5 ${
                          isSelected ? "bg-accent" : "bg-[#27272A]"
                        }`}
                      />
                    </div>
                    <div className="font-display text-sm font-bold text-white">
                      {proj.id}
                    </div>
                    <div className="font-mono text-[10px] text-[#A1A1AA]">
                      {proj.subtitle}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Node Telemetry & Proof Inspector */}
      {inspector ? (
        <div className="flex flex-col justify-between gap-4 border border-[#27272A] bg-white/[0.015] p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold">
              <span className="text-primary">{inspector.badge}</span>
              <span className="text-[#27272A]">{"//"}</span>
              <span className="text-[#A1A1AA]">
                {pinned || externalPin
                  ? "PINNED (CLICK NODE AGAIN TO RELEASE)"
                  : "HOVER TRACE"}
              </span>
            </div>
            <div className="font-display text-lg font-bold text-white">
              {inspector.title}
            </div>
            <p className="text-sm text-[#A1A1AA]">{inspector.body}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold">
            {inspector.links.map((lk) =>
              lk.internal ? (
                <Link
                  key={lk.label}
                  href={lk.href}
                  className="inline-flex items-center gap-1.5 border border-[#27272A] bg-[#0A0A0C] px-3 py-1.5 text-white transition-colors hover:border-primary"
                >
                  <span>{lk.label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <a
                  key={lk.label}
                  href={lk.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[#27272A] bg-[#0A0A0C] px-3 py-1.5 text-white transition-colors hover:border-primary"
                >
                  <span>{lk.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )
            )}
            {(pinned || externalPin) && (
              <motion.button
                type="button"
                onClick={() => {
                  setPinned(null);
                  onClearHighlight();
                }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 500, damping: 28 }
                }
                className="cursor-pointer border border-[#27272A] px-2.5 py-1.5 text-[#A1A1AA] transition-colors hover:border-accent hover:text-white"
              >
                Clear
              </motion.button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between border border-[#27272A] bg-white/[0.015] px-5 py-4 font-mono text-xs font-semibold text-[#A1A1AA]">
          <span>
            <span className="text-primary">TRACE STANDBY</span> {"//"} Hover
            or click any domain, technology, or project node to reveal its
            dependency curves.
          </span>
        </div>
      )}
    </div>
  );
}
