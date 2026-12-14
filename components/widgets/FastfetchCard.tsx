"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { EDUCATION, PROFILE } from "@/lib/portfolio-data";

const SPECS: Array<{ key: string; value: string; accent?: boolean }> = [
  { key: "user", value: `${PROFILE.handle}@linux`, accent: true },
  { key: "role", value: PROFILE.role },
  {
    key: "edu",
    value: `${EDUCATION.shortDegree} · ${EDUCATION.shortInstitution} (${EDUCATION.status})`,
  },
  { key: "stack", value: PROFILE.coreStack.join(" · ") },
  { key: "repos", value: "StudyForge · capacity-connect" },
  { key: "lead", value: "VCET Hackathon (Deputy Head)" },
  { key: "status", value: "exit 0 — open to internships & builds", accent: true },
];

const ASCII_MARK = [
  "      /\\      ",
  "     /  \\     ",
  "    /\\   \\    ",
  "   /  __  \\   ",
  "  /  /  \\  \\  ",
  " /__/    \\__\\ ",
];

const PALETTE_SWATCHES = ["#0A0A0C", "#27272A", "var(--accent)", "var(--primary)", "#A1A1AA", "#FFFFFF"];

export function FastfetchCard() {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <motion.div
      id="fastfetch"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduceMotion ? 0 : 0.42 }}
      className="scroll-mt-24 border border-[#27272A] bg-[#0A0A0C]"
    >
      {/* Terminal Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] bg-white/[0.015] px-4 py-2.5 font-mono text-[11px] font-semibold">
        <span className="text-white">
          <span className="text-primary">adityapraja@linux</span>{" "}
          <span className="text-accent">~</span>{" "}
          <span className="text-primary">$</span> fastfetch
        </span>
        <span className="border border-[#27272A] px-2 py-0.5 text-[10px] text-[#A1A1AA]">
          tty1 · zsh
        </span>
      </div>

      {/* Fastfetch Body */}
      <div className="grid grid-cols-1 gap-6 p-5 font-mono text-xs sm:grid-cols-[auto_1fr] sm:items-center sm:p-6">
        {/* Minimal Arch-style ASCII emblem */}
        <pre
          aria-hidden="true"
          className="hidden select-none leading-[1.35] text-primary sm:block sm:border-r sm:border-[#27272A] sm:pr-6"
        >
          {ASCII_MARK.join("\n")}
        </pre>

        {/* System Specs */}
        <div className="min-w-0 space-y-2">
          <div className="border-b border-[#27272A] pb-1.5 text-[11px] font-bold">
            <span className="text-primary">{PROFILE.handle}</span>
            <span className="text-[#A1A1AA]">@</span>
            <span className="text-white">archlinux</span>
          </div>

          <dl className="space-y-1.5">
            {SPECS.map((spec) => (
              <div key={spec.key} className="flex items-baseline gap-x-2">
                <dt className="w-16 shrink-0 text-accent">{spec.key}:</dt>
                <dd
                  className={
                    spec.accent
                      ? "min-w-0 flex-1 break-words font-semibold text-primary"
                      : "min-w-0 flex-1 break-words text-zinc-200"
                  }
                >
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Terminal Color Swatches */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              {PALETTE_SWATCHES.map((hex) => (
                <span
                  key={hex}
                  className="h-3 w-5 border border-[#27272A]"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <span className="text-[11px] text-[#71717A]">
              i use arch btw
            </span>
          </div>
        </div>
      </div>

      {/* LinkedIn & Resume Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] bg-white/[0.015] px-4 py-3 font-mono text-xs font-semibold">
        <span className="text-[#A1A1AA]">
          <span className="text-primary">$</span> open --profile
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-primary px-3.5 py-2 text-[#0A0A0C] transition-colors hover:bg-primary-hover"
          >
            <span>LinkedIn</span>
            <span aria-hidden="true">↗</span>
          </a>
          <a
            href={`mailto:${PROFILE.email}?subject=Resume%20Request%20-%20Portfolio`}
            className="inline-flex items-center gap-1.5 border border-[#27272A] bg-[#0A0A0C] px-3.5 py-2 text-white transition-colors hover:border-accent"
          >
            <span>Request Resume</span>
            <span aria-hidden="true">✉</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
}
