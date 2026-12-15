"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { copyToClipboard } from "@/lib/clipboard";
import { PROJECTS, type ProjectItem } from "@/lib/portfolio-data";
import FolderFloat from "../ui/FolderFloat";
import { SectionHeader } from "../ui/SectionHeader";
import { SectionContent } from "../ui/SectionSequence";
import { TechAsteroidRain } from "../widgets/TechAsteroidRain";

const GitActivityStrip = dynamic(
  () => import("../widgets/GitActivityStrip").then((m) => m.GitActivityStrip),
  { ssr: false }
);

const ProjectArchitectureDiagram = dynamic(
  () =>
    import("../widgets/ProjectArchitectureDiagram").then(
      (m) => m.ProjectArchitectureDiagram
    ),
  { ssr: false }
);

const FOLDER_ITEMS = PROJECTS.map((p) => ({
  label: p.name,
  value: p.id,
}));

function CompactProjectCard({
  project,
  index,
  folderOpen,
  onOpen,
}: {
  project: ProjectItem;
  index: number;
  folderOpen: boolean;
  onOpen: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const spotRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const visibleStack = project.stack.slice(0, 4);
  const extraCount = Math.max(0, project.stack.length - visibleStack.length);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const spot = spotRef.current;
    if (!spot) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    spot.style.background = `radial-gradient(280px circle at ${x.toFixed(1)}% ${y.toFixed(1)}%, rgba(var(--primary-rgb, 255, 90, 54), 0.11), rgba(var(--accent-rgb, 117, 106, 159), 0.05) 45%, transparent 75%)`;
  };

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHovered(false)}
      className="group relative flex flex-col overflow-hidden border border-[#27272A] bg-[#0A0A0C] sm:flex-row"
    >
      {/* Interactive cursor spotlight */}
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none"
        style={{
          opacity: hovered ? 1 : 0,
          background:
            "radial-gradient(280px circle at 50% 50%, rgba(var(--primary-rgb, 255, 90, 54), 0.11), rgba(var(--accent-rgb, 117, 106, 159), 0.05) 45%, transparent 75%)",
        }}
      />

      {/* Left visual strip */}
      <div className="relative aspect-[2/1] w-full shrink-0 overflow-hidden border-b border-[#27272A] sm:aspect-auto sm:w-36 sm:self-stretch sm:border-r sm:border-b-0">
        <motion.div
          className="absolute inset-0"
          animate={{ scale: hovered && !reduceMotion ? 1.02 : 1 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
          }
        >
          <TechAsteroidRain stack={project.stack} active={hovered && folderOpen} />
        </motion.div>
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: hovered && !reduceMotion ? 1 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="pointer-events-none absolute inset-0 z-20 border border-primary/70 shadow-[inset_0_0_18px_rgba(var(--primary-rgb,255,90,54),0.12)]"
        />
      </div>

      {/* Right Content & Footer */}
      <div className="relative z-10 flex flex-1 flex-col justify-between min-w-0">
        {/* Clickable Main Card Body */}
        <motion.button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${project.name} details`}
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 500, damping: 28 }
          }
          className="flex w-full flex-1 cursor-pointer flex-col gap-3 p-5 text-left"
        >
          <div className="flex w-full items-center justify-between gap-2 font-mono text-[11px] font-semibold">
            <span className="text-primary">{project.code}</span>
            <span className="border border-[#27272A] px-2 py-0.5 text-[10px] text-[#A1A1AA] transition-colors group-hover:border-primary/60 group-hover:text-white">
              cat details
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold tracking-tight text-white transition-colors group-hover:text-primary">
              {project.name}
            </h3>
            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              {project.tagline}
            </p>
          </div>

          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {visibleStack.map((tech) => (
              <span
                key={tech}
                className="border border-[#27272A] bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A1A1AA]"
              >
                {tech}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="border border-[#27272A] px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
                +{extraCount}
              </span>
            )}
          </div>
        </motion.button>

        {/* Compact Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] bg-white/[0.015] px-4 py-2.5 font-mono text-[11px] font-semibold sm:px-5">
          <span className="truncate text-accent">{project.teamContext}</span>
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href={`/projects/${project.id}`}
              className="text-[#A1A1AA] transition-colors hover:text-white"
            >
              Case Study →
            </Link>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary transition-colors hover:text-primary-hover"
              >
                Live ↗
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white transition-colors hover:text-primary"
            >
              Code ↗
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function ProjectDetailModal({
  project,
  onClose,
  onSelectSkill,
}: {
  project: ProjectItem;
  onClose: () => void;
  onSelectSkill?: (skill: string) => void;
}) {
  const [copiedClone, setCopiedClone] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "architecture">("overview");
  const copyTimerRef = useRef<number>(0);
  const reduceMotion = useReducedMotion() ?? false;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyClone = async () => {
    if (await copyToClipboard(`git clone ${project.repoUrl}.git`)) {
      setCopiedClone(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedClone(false), 1800);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.3 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`modal-title-${project.id}`}
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        transition={{
          duration: reduceMotion ? 0 : 0.3,
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[88dvh] w-full max-w-3xl overflow-y-auto border border-[#27272A] bg-[#0A0A0C] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-8"
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#27272A] pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold">
              <span className="text-primary">{project.code}</span>
              <span className="text-[#27272A]">{"//"}</span>
              <span className="text-[#A1A1AA]">{project.teamContext}</span>
            </div>
            <h3
              id={`modal-title-${project.id}`}
              className="font-display text-2xl font-bold text-white sm:text-3xl"
            >
              {project.name}
            </h3>
            <p className="font-mono text-xs font-semibold text-accent">
              {project.role}
            </p>
          </div>

          <motion.button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 500, damping: 28 }
            }
            className="cursor-pointer border border-[#27272A] px-3 py-1.5 font-mono text-xs font-semibold text-[#A1A1AA] transition-colors hover:border-primary hover:text-white"
          >
            CLOSE [ESC]
          </motion.button>
        </div>

        {/* Modal Tabs */}
        <div
          role="tablist"
          aria-label="Project details view"
          className="flex border-b border-[#27272A] pt-4 font-mono text-xs font-semibold"
        >
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "architecture", label: "Architecture" },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 500, damping: 28 }
                }
                className={`cursor-pointer border border-b-0 px-4 py-2 transition-colors ${selected
                  ? "border-[#27272A] border-t-primary bg-white/[0.025] text-white"
                  : "border-transparent text-[#A1A1AA] hover:text-white"
                  }`}
              >
                <span className={selected ? "text-primary" : "text-[#27272A]"}>
                  $
                </span>{" "}
                {tab.label}
              </motion.button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="space-y-6 py-6">
          {activeTab === "architecture" ? (
            <ProjectArchitectureDiagram
              nodes={project.architecture.nodes}
              edges={project.architecture.edges}
              onSelectTech={(tech) => {
                onClose();
                onSelectSkill?.(tech);
              }}
            />
          ) : (
            <>
              <p className="text-sm leading-relaxed text-[#A1A1AA]">
                {project.tagline}
              </p>

              <div className="space-y-2 border border-[#27272A] bg-white/[0.015] p-4">
                <div className="font-mono text-[11px] font-semibold tracking-wider text-primary uppercase">
                  Problem Solved
                </div>
                <p className="text-sm leading-[1.6] text-zinc-200">
                  {project.problem}
                </p>
              </div>

              <div className="space-y-2 border border-[#27272A] bg-white/[0.015] p-4">
                <div className="font-mono text-[11px] font-semibold tracking-wider text-accent uppercase">
                  Architecture &amp; Trade-Off
                </div>
                <p className="text-sm leading-[1.6] text-zinc-200">
                  {project.tradeoff}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
                  Highlights
                </div>
                <ul className="space-y-2 text-sm leading-relaxed text-[#A1A1AA]">
                  {project.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[11px] font-semibold tracking-wider text-[#A1A1AA] uppercase">
                  Stack (Click to Trace in Skills)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <motion.button
                      key={tech}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectSkill?.(tech);
                      }}
                      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 500, damping: 28 }
                      }
                      className="cursor-pointer border border-[#27272A] bg-white/[0.02] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#A1A1AA] transition-colors hover:border-primary hover:bg-primary/15 hover:text-white"
                    >
                      {tech}
                    </motion.button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#27272A] pt-5">
          <p className="font-mono text-[11px] font-semibold text-[#A1A1AA]">
            <span className="text-primary">✓</span> {project.verification}
          </p>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold">
            <motion.button
              type="button"
              onClick={handleCopyClone}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 500, damping: 28 }
              }
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#27272A] bg-white/[0.02] px-3 py-2 text-[#A1A1AA] transition-colors hover:border-primary hover:text-white"
            >
              <span className="text-primary">$</span>
              <span>{copiedClone ? "copied clone cmd" : "git clone"}</span>
            </motion.button>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-primary px-4 py-2 text-[#0A0A0C] transition-colors hover:bg-primary-hover"
              >
                <span>Live Demo</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            <Link
              href={`/projects/${project.id}`}
              className="inline-flex items-center gap-1.5 border border-[#27272A] bg-white/[0.02] px-3 py-2 text-[#A1A1AA] transition-colors hover:border-primary hover:text-white"
            >
              <span>Case Study</span>
              <span aria-hidden="true">→</span>
            </Link>
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#27272A] bg-[#0A0A0C] px-4 py-2 text-white transition-colors hover:border-accent"
            >
              <span>Source Code</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ProjectsSection({
  onSelectSkill,
  asteroidDocked = false,
}: {
  onSelectSkill?: (skill: string) => void;
  asteroidDocked?: boolean;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [folderOpen, setFolderOpen] = useState(false);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-12 sm:px-8 sm:py-14"
    >
      <SectionHeader
        id="projects-heading"
        sectionName="projects"
        cursorVisible={asteroidDocked}
        cursorId="projects-heading-cursor"
        waitForCursor
      />

      <SectionContent sectionId="projects">
        <>
      {/* Interactive Project Folder (<FolderFloat />) */}
      <div className="flex flex-col items-center justify-center pt-16 pb-6">
        <FolderFloat
          items={FOLDER_ITEMS}
          label="Project"
          sublabel={
            folderOpen
              ? `${PROJECTS.length} builds · click to close`
              : `${PROJECTS.length} builds · click to open`
          }
          trigger="click"
          closeOnSelect={false}
          physics
          drift={0.5}
          onOpenChange={setFolderOpen}
          onSelect={(value) => {
            const match = PROJECTS.find((p) => p.id === value);
            if (match) setSelectedProject(match);
          }}
          folderColor="#18181B"
          frontColor="#27272A"
          paperColor="var(--primary)"
          itemColor="#0A0A0C"
          itemTextColor="#FFFFFF"
          labelColor="#FFFFFF"
          width={220}
          height={156}
          radius={0}
          spread={135}
          lift={24}
          tilt={6}
          flapAngle={34}
          restAngle={16}
          openDuration={520}
          stagger={45}
          bounce={0.3}
        />

        {/* Crawlable direct case-study links always visible in initial HTML */}
        <nav
          aria-label="Project case studies"
          className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-xs"
        >
          {PROJECTS.map((project, idx) => (
            <React.Fragment key={project.id}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#3F3F46]">
                  /
                </span>
              )}
              <Link
                href={`/projects/${project.id}`}
                className="text-[#A1A1AA] underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                {project.name}
              </Link>
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Always-mounted for SSR crawlability, collapsed smoothly until folder opens */}
      <motion.div
        initial={false}
        animate={{
          height: folderOpen ? "auto" : 0,
          opacity: folderOpen ? 1 : 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.35,
          ease: [0.22, 1, 0.36, 1],
        }}
        aria-hidden={!folderOpen}
        inert={!folderOpen ? true : undefined}
        className="overflow-hidden"
      >
        <div className="pt-4">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
            {PROJECTS.map((project, idx) => (
              <CompactProjectCard
                key={project.id}
                project={project}
                index={idx}
                folderOpen={folderOpen}
                onOpen={() => setSelectedProject(project)}
              />
            ))}
          </div>

          {folderOpen && <GitActivityStrip />}
        </div>
      </motion.div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            onSelectSkill={onSelectSkill}
          />
        )}
      </AnimatePresence>
        </>
      </SectionContent>
    </section>
  );
}
