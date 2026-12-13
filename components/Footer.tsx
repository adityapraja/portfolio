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
    const updateScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100))));
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  return (
    <footer className="border-t border-[#27272A] bg-[#0A0A0C]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono text-[11px] font-semibold text-[#A1A1AA] sm:px-8">
        {/* Tmux Left Status Cluster */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-[#FF5A36] px-2 py-0.5 font-bold text-[#0A0A0C]">
            [0:{PROFILE.handle}]
          </span>
          <span className="border border-[#27272A] bg-white/[0.02] px-2 py-0.5 text-white">
            #{activeSection}
          </span>
          <span className="hidden text-[#756A9F] sm:inline">zsh</span>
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
              className="cursor-pointer border border-[#27272A] px-2 py-0.5 text-[10px] text-[#A1A1AA] transition-colors hover:border-[#FF5A36] hover:text-white"
            >
              <span className="text-[#FF5A36]">&gt;_</span> Ctrl+K
            </button>
          )}
          <a
            href={`mailto:${PROFILE.email}`}
            className="transition-colors hover:text-[#FF5A36]"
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
            className="transition-colors hover:text-[#756A9F]"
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
            className="border border-[#27272A] px-2.5 py-0.5 text-white transition-colors hover:border-[#FF5A36]"
          >
            cd ~ ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
