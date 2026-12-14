"use client";

import { motion, useReducedMotion } from "motion/react";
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
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-20 bg-gradient-to-b from-[#0A0A0C]/95 via-[#0A0A0C]/65 to-transparent backdrop-blur-md sm:h-24"
        style={{
          maskImage: "linear-gradient(to bottom, black 52%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 52%, transparent 100%)",
        }}
      />
      <nav
        aria-label="Section navigation"
        className="fixed top-4 left-1/2 z-50 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 transform-gpu items-center gap-0.5 overflow-x-auto border border-[#27272A] bg-[#0A0A0C]/85 p-1 backdrop-blur-md"
      >
      {NAV_ITEMS.map((item) => {
        const isActive = activeId === item.id;
        return (
          <motion.a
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
            className={`relative isolate shrink-0 px-2 py-1.5 font-display text-[10px] font-bold tracking-wider uppercase transition-colors sm:px-3.5 sm:text-[11px] ${isActive ? "text-white" : "text-[#A1A1AA] hover:text-white"
              }`}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 500, damping: 28 }
            }
          >
            {isActive && (
              <motion.span
                layoutId="nav-active-underline"
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 360, damping: 32 }
                }
                className="pointer-events-none absolute inset-x-3 bottom-0 z-0 h-px bg-primary shadow-[0_0_8px_rgba(var(--primary-rgb,255,90,54),0.7)]"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </motion.a>
        );
      })}

      {onOpenPalette && (
        <>
          <span aria-hidden="true" className="mx-0.5 h-4 w-px shrink-0 bg-[#27272A] sm:mx-1" />
          <motion.button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette"
            title="Open Command Palette (Ctrl+K)"
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[#27272A] bg-white/[0.02] px-2 py-1.5 font-mono text-[10px] font-semibold text-[#A1A1AA] transition-colors hover:border-primary hover:text-white sm:px-2.5"
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 500, damping: 28 }
            }
          >
            <span className="text-primary">&gt;_</span>
            <span className="hidden sm:inline">Ctrl+K</span>
          </motion.button>
        </>
      )}
      </nav>
    </>
  );
}
