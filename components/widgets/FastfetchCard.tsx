"use client";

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
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduceMotion ? 0 : 0.36 }}
      className="scroll-mt-24 border border-[#27272A] bg-[#0A0A0C] p-4 font-mono text-xs sm:p-5"
    >
      {/* Inline Prompt Line (no header box) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
        <span className="text-white">
          <span className="text-primary">{PROFILE.handle}@archlinux</span>{" "}
          <span className="text-accent">~</span>{" "}
          <span className="text-primary">$</span> fastfetch
        </span>
        <span className="text-[#71717A]">i use arch btw</span>
      </div>

      {/* Fastfetch Output (no inner grid dividers) */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[auto_1fr] sm:items-start">
        <pre
          aria-hidden="true"
          className="hidden select-none leading-[1.35] text-primary sm:block"
        >
          {ASCII_MARK.join("\n")}
        </pre>

        <div className="min-w-0 space-y-2">
          <div className="text-[11px] font-bold">
            <span className="text-primary">{PROFILE.handle}</span>
            <span className="text-[#A1A1AA]">@</span>
            <span className="text-white">archlinux</span>
            <div className="text-[#27272A]">---------------------</div>
          </div>

          <dl className="space-y-1">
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

          {/* Borderless Palette Swatches & Inline Links */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center" aria-hidden="true">
              {PALETTE_SWATCHES.map((hex) => (
                <span
                  key={hex}
                  className="h-2.5 w-4"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary transition-colors hover:text-white"
              >
                LinkedIn ↗
              </a>
              <a
                href={`mailto:${PROFILE.email}?subject=Resume%20Request%20-%20Portfolio`}
                className="text-[#A1A1AA] transition-colors hover:text-white"
              >
                Request Resume ✉
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
