"use client";

import React, { useEffect, useState } from "react";
import { PROFILE } from "@/lib/portfolio-data";
import { smoothScrollTo } from "@/lib/smooth-scroll";

export function Footer({
  activeSection = "hero",
  onSelectSection,
  onOpenPalette,
}: {
  activeSection?: string;
  onSelectSection?: (id: string) => void;
  onOpenPalette?: () => void;
}) {
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const nextPct =
        maxScroll <= 0
          ? 0
          : Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setScrollPct((prev) => (prev === nextPct ? prev : nextPct));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <footer className="border-t border-[#27272A] bg-[#0A0A0C]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono text-[11px] font-semibold text-[#A1A1AA] sm:px-8">
        {/* Tmux Left Status Cluster */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-primary px-2 py-0.5 font-bold text-[#0A0A0C]">
            [0:{PROFILE.handle}]
          </span>
          <span className="border border-[#27272A] bg-white/[0.02] px-2 py-0.5 text-white">
            #{activeSection}
          </span>
          <span className="hidden text-accent sm:inline">zsh</span>
          <span className="hidden text-[#27272A] md:inline">|</span>
          <span className="hidden text-[10px] text-[#A1A1AA] md:inline">
            j/k · 0-5 nav
          </span>
        </div>

        {/* Tmux Right Links & Scroll Cluster */}
        <div className="flex flex-wrap items-center gap-3.5">
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              className="cursor-pointer border border-[#27272A] px-2 py-0.5 text-[10px] text-[#A1A1AA] transition-colors hover:border-primary hover:text-white"
            >
              <span className="text-primary">&gt;_</span> Ctrl+K
            </button>
          )}
          <a
            href={`mailto:${PROFILE.email}`}
            className="transition-colors hover:text-primary"
          >
            Email
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            GitHub
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-accent"
          >
            LinkedIn
          </a>
          <span className="border border-[#27272A] bg-white/[0.02] px-2 py-0.5 text-[10px] text-white tabular-nums">
            {scrollPct}%
          </span>
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              if (onSelectSection) {
                onSelectSection("hero");
              } else {
                smoothScrollTo("hero");
              }
            }}
            className="border border-[#27272A] px-2.5 py-0.5 text-white transition-colors hover:border-primary"
          >
            cd ~ ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
