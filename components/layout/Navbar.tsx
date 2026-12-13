"use client";

import React from "react";
import { motion } from "motion/react";
import { smoothScrollTo } from "@/lib/smooth-scroll";

const NAV_ITEMS = [
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "stats", label: "Stats" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

export function Navbar({
  activeId = "hero",
  onSelectSection,
  onOpenPalette,
}: {
  activeId?: string;
  onSelectSection?: (id: string) => void;
  onOpenPalette?: () => void;
}) {
  return (
    <nav
      aria-label="Section navigation"
      className="fixed top-4 left-1/2 z-50 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 transform-gpu items-center gap-0.5 overflow-x-auto border border-[#27272A] bg-[#0A0A0C]/85 p-1 backdrop-blur-md"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              if (onSelectSection) {
                onSelectSection(item.id);
              } else {
                smoothScrollTo(item.id);
              }
            }}
            className={`relative isolate shrink-0 px-3 py-1.5 font-display text-[11px] font-bold tracking-wider uppercase transition-colors sm:px-3.5 ${
              isActive ? "text-white" : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="nav-active-pill"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                className="pointer-events-none absolute inset-0 z-0 border border-primary/50 bg-primary/20"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </a>
        );
      })}

      {onOpenPalette && (
        <>
          <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-[#27272A]" />
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette"
            title="Open Command Palette (Ctrl+K)"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[#27272A] bg-white/[0.02] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#A1A1AA] transition-colors hover:border-primary hover:text-white"
          >
            <span className="text-primary">&gt;_</span>
            <span className="hidden sm:inline">Ctrl+K</span>
          </button>
        </>
      )}
    </nav>
  );
}
