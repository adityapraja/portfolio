"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PROJECTS, type ProjectItem } from "@/lib/portfolio-data";
import { GitActivityStrip } from "./GitActivityStrip";
import { SectionHeader } from "./SectionHeader";
import { TechAsteroidRain } from "./TechAsteroidRain";

function CompactProjectCard({
  project,
  index,
  onOpen,
}: {
  project: ProjectItem;
  index: number;
  onOpen: () => void;
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const visibleStack = project.stack.slice(0, 4);
  const extraCount = Math.max(0, project.stack.length - visibleStack.length);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="group relative flex flex-col overflow-hidden border border-[#27272A] bg-[#0A0A0C] transition-colors hover:border-[#FF5A36]/60 sm:flex-row"
    >
      {/* Interactive cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(255, 90, 54, 0.11), rgba(117, 106, 159, 0.05) 45%, transparent 75%)`,
        }}
      />

      {/* Left Visual Strip: Raining Tech Asteroids onto Planet */}
      <TechAsteroidRain stack={project.stack} active={spot.active} />

      {/* Right Content & Footer */}
      <div className="relative z-10 flex flex-1 flex-col justify-between min-w-0">
        {/* Clickable Main Card Body */}
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${project.name} details`}
          className="flex w-full flex-1 cursor-pointer flex-col gap-3 p-5 text-left"
        >
          <div className="flex w-full items-center justify-between gap-2 font-mono text-[11px] font-semibold">
            <span className="text-[#FF5A36]">{project.code}</span>
            <span className="border border-[#27272A] px-2 py-0.5 text-[10px] text-[#A1A1AA] transition-colors group-hover:border-[#FF5A36]/60 group-hover:text-white">
              cat details
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold tracking-tight text-white transition-colors group-hover:text-[#FF5A36]">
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
              <span className="border border-[#27272A] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#756A9F]">
                +{extraCount}
              </span>
            )}
          </div>
        </button>

        {/* Compact Action Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#27272A] bg-white/[0.015] px-5 py-2.5 font-mono text-[11px] font-semibold">
          <span className="truncate text-[#756A9F]">{project.teamContext}</span>
          <div className="flex shrink-0 items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FF5A36] transition-colors hover:text-[#FF7352]"
              >
                Live ↗
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white transition-colors hover:text-[#FF5A36]"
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

  const handleCopyClone = async () => {
    try {
      await navigator.clipboard.writeText(`git clone ${project.repoUrl}.git`);
      setCopiedClone(true);
      window.setTimeout(() => setCopiedClone(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`modal-title-${project.id}`}
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto border border-[#27272A] bg-[#0A0A0C] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-8"
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#27272A] pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold">
              <span className="text-[#FF5A36]">{project.code}</span>
              <span className="text-[#27272A]">{"//"}</span>
              <span className="text-[#A1A1AA]">{project.teamContext}</span>
            </div>
            <h3
              id={`modal-title-${project.id}`}
              className="font-display text-2xl font-bold text-white sm:text-3xl"
            >
              {project.name}
            </h3>
            <p className="font-mono text-xs font-semibold text-[#756A9F]">
              {project.role}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="cursor-pointer border border-[#27272A] px-3 py-1.5 font-mono text-xs font-semibold text-[#A1A1AA] transition-colors hover:border-[#FF5A36] hover:text-white"
          >
            CLOSE [ESC]
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-6 py-6">
          <p className="text-sm leading-relaxed text-[#A1A1AA]">
            {project.tagline}
          </p>

          <div className="space-y-2 border border-[#27272A] bg-white/[0.015] p-4">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-[#FF5A36] uppercase">
              Problem Solved
            </div>
            <p className="text-sm leading-[1.6] text-zinc-200">
              {project.problem}
            </p>
          </div>

          <div className="space-y-2 border border-[#27272A] bg-white/[0.015] p-4">
            <div className="font-mono text-[11px] font-semibold tracking-wider text-[#756A9F] uppercase">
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
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#FF5A36]" />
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
                <button
                  key={tech}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectSkill?.(tech);
                  }}
                  className="cursor-pointer border border-[#27272A] bg-white/[0.02] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#A1A1AA] transition-colors hover:border-[#FF5A36] hover:bg-[#FF5A36]/15 hover:text-white"
                >
                  {tech}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#27272A] pt-5">
          <p className="font-mono text-[11px] font-semibold text-[#A1A1AA]">
            <span className="text-[#FF5A36]">✓</span> {project.verification}
          </p>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold">
            <button
              type="button"
              onClick={handleCopyClone}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[#27272A] bg-white/[0.02] px-3 py-2 text-[#A1A1AA] transition-colors hover:border-[#FF5A36] hover:text-white"
            >
              <span className="text-[#FF5A36]">$</span>
              <span>{copiedClone ? "copied clone cmd" : "git clone"}</span>
            </button>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#FF5A36] px-4 py-2 text-[#0A0A0C] transition-colors hover:bg-[#FF7352]"
              >
                <span>Live Demo</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#27272A] bg-[#0A0A0C] px-4 py-2 text-white transition-colors hover:border-[#756A9F]"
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
}: {
  onSelectSkill?: (skill: string) => void;
}) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8"
    >
      <SectionHeader id="projects-heading" sectionName="projects" />

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
        {PROJECTS.map((project, idx) => (
          <CompactProjectCard
            key={project.id}
            project={project}
            index={idx}
            onOpen={() => setSelectedProject(project)}
          />
        ))}
      </div>

      <GitActivityStrip />

      <AnimatePresence>
        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            onSelectSkill={onSelectSkill}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
