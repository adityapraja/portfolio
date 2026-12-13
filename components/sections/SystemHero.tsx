"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { FaLinkedin } from "react-icons/fa";
import { MdMailOutline } from "react-icons/md";
import { SiGithub, SiLeetcode } from "react-icons/si";
import DecryptedText from "../ui/DecryptedText";
import { TechHalfGlobe } from "../widgets/TechHalfGlobe";
import { PROFILE } from "@/lib/portfolio-data";
import { getActiveThemePreset, THEME_EVENT_NAME } from "@/lib/theme-presets";

export function SystemHero({
  onSelectSkill,
  onOpenTerminal,
}: {
  onSelectSkill?: (skill: string) => void;
  onOpenTerminal?: () => void;
}) {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [scrambleColor, setScrambleColor] = useState("#FF5A36");

  useEffect(() => {
    const sync = () => setScrambleColor(getActiveThemePreset().primary);
    sync();
    window.addEventListener(THEME_EVENT_NAME, sync);
    return () => window.removeEventListener(THEME_EVENT_NAME, sync);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const glow = glowRef.current;
    if (!glow) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    glow.style.background = `radial-gradient(520px circle at ${x.toFixed(1)}% ${y.toFixed(1)}%, rgba(var(--primary-rgb, 255, 90, 54), 0.11), rgba(var(--accent-rgb, 117, 106, 159), 0.06) 40%, transparent 72%)`;
  };

  return (
    <section
      id="hero"
      aria-label="Hero"
      onPointerMove={handlePointerMove}
      className="relative flex min-h-dvh w-full flex-col justify-end overflow-hidden bg-transparent px-4 pt-16 pb-10 text-white sm:px-8 sm:pt-20 sm:pb-14"
    >
      {/* Interactive pointer-reactive radial aura */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(520px circle at 50% 45%, rgba(var(--primary-rgb, 255, 90, 54), 0.11), rgba(var(--accent-rgb, 117, 106, 159), 0.06) 40%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-end">
        {/* Minimal 3D Globe softly fading behind the hero name */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 -mb-16 flex w-full items-center justify-center sm:-mb-24"
        >
          <TechHalfGlobe onSelectSkill={onSelectSkill} />
        </motion.div>

        {/* Name & Social/Email Icons Anchored Low */}
        <div className="relative z-20 flex w-full max-w-5xl flex-col items-center text-center">
          {/* Hero Headline (<DecryptedText />) */}
          <h1 className="text-center font-display text-[clamp(2.65rem,8vw,5.4rem)] leading-[1.02] font-bold tracking-tight text-white">
            <DecryptedText
              text="ADITYA PRAJAPATI"
              animateOn="inViewHover"
              effect="scramble"
              sequential={true}
              revealDirection="start"
              speed={50}
              maxIterations={10}
              hoverRadius={100}
              scrambleColor={scrambleColor}
              loop={false}
              useOriginalCharsOnly={false}
              characters="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+"
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-3xl text-base leading-[1.6] text-[#A1A1AA] sm:text-lg"
          >
            {PROFILE.summary}
          </motion.p>

          {/* Social & Email Icon Links */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 flex items-center justify-center gap-3"
          >
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub — adityapraja"
              className="flex h-12 w-12 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
            >
              <SiGithub className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn — adityaprajapati13"
              className="flex h-12 w-12 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
            >
              <FaLinkedin className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href={PROFILE.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LeetCode"
              title="LeetCode — adityapraja"
              className="flex h-12 w-12 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
            >
              <SiLeetcode className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${PROFILE.email}`}
              aria-label={`Email ${PROFILE.email}`}
              title={PROFILE.email}
              className="flex h-12 w-12 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary"
            >
              <MdMailOutline className="h-5 w-5" aria-hidden="true" />
            </a>

            {onOpenTerminal && (
              <button
                type="button"
                onClick={onOpenTerminal}
                aria-label="Open interactive TUI terminal"
                title="Open Interactive Terminal (` or click)"
                className="group inline-flex h-12 cursor-pointer items-center gap-2 border border-primary/65 bg-primary/12 px-4 font-mono text-xs font-bold tracking-wider text-white uppercase transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-[#0A0A0C]"
              >
                <span className="text-primary transition-colors group-hover:text-[#0A0A0C]">
                  &gt;_
                </span>
                <span>Terminal</span>
              </button>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
