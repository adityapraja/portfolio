"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { FaLinkedin } from "react-icons/fa";
import { SiGithub, SiLeetcode } from "react-icons/si";
import { PROFILE } from "@/lib/portfolio-data";
import { smoothScrollTo } from "@/lib/smooth-scroll";

const FOOTER_LINKS = [
  { id: "projects", label: "Work" },
  { id: "hero", label: "About" },
  { id: "skills", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;

export function Footer({
  activeSection = "hero",
  onSelectSection,
  onOpenPalette,
}: {
  activeSection?: string;
  onSelectSection?: (id: string) => void;
  onOpenPalette?: () => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;

  const handleNavigate = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    event.preventDefault();
    if (onSelectSection) {
      onSelectSection(id);
    } else {
      smoothScrollTo(id);
    }
  };

  return (
    <footer className="border-t border-[#27272A] bg-[#0A0A0C]">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:px-8 md:flex-row md:items-center md:justify-between">
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-1"
        >
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(event) => handleNavigate(event, link.id)}
              className={`inline-flex min-h-11 items-center px-2 font-mono text-xs transition-colors hover:text-white ${
                activeSection === link.id ? "text-primary" : "text-[#A1A1AA]"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
          <div className="flex items-center gap-1">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="inline-flex h-11 w-11 items-center justify-center text-[#A1A1AA] transition-colors hover:text-white"
            >
              <SiGithub aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="inline-flex h-11 w-11 items-center justify-center text-[#A1A1AA] transition-colors hover:text-white"
            >
              <FaLinkedin aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href={PROFILE.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LeetCode"
              title="LeetCode"
              className="inline-flex h-11 w-11 items-center justify-center text-[#A1A1AA] transition-colors hover:text-white"
            >
              <SiLeetcode aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${PROFILE.email}?subject=${encodeURIComponent("Resume request")}`}
              className="inline-flex min-h-11 items-center px-3 font-mono text-xs text-[#A1A1AA] transition-colors hover:text-white"
            >
              Resume
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#27272A] pt-2 font-mono text-[11px] text-[#A1A1AA] sm:border-t-0 sm:pt-0">
            <span className="inline-flex min-h-11 items-center gap-2">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 motion-reduce:animate-none"
              />
              Open to roles
            </span>
            <span className="inline-flex min-h-11 items-center">
              © 2026 {PROFILE.name}
            </span>
            {onOpenPalette && (
              <motion.button
                type="button"
                onClick={onOpenPalette}
                className="inline-flex min-h-11 cursor-pointer items-center transition-colors hover:text-white"
                aria-label="Open command palette"
                title="Open command palette (Ctrl+K)"
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 500, damping: 28 }
                }
              >
                Ctrl+K
              </motion.button>
            )}
            <a
              href="#hero"
              onClick={(event) => handleNavigate(event, "hero")}
              className="inline-flex min-h-11 items-center transition-colors hover:text-white"
            >
              Top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
