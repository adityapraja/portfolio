"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FaLinkedin } from "react-icons/fa";
import { MdMailOutline } from "react-icons/md";
import { SiGithub, SiLeetcode } from "react-icons/si";
import DecryptedText from "../ui/DecryptedText";
import { TechHalfGlobe, type AsteroidOrigin } from "../widgets/TechHalfGlobe";
import { PROFILE } from "@/lib/portfolio-data";
import { getActiveThemePreset, THEME_EVENT_NAME } from "@/lib/theme-presets";

type HeroActionId = "github" | "linkedin" | "leetcode" | "email" | "terminal";

function HeroActionBrackets({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <motion.span
      layoutId="hero-action-brackets"
      aria-hidden="true"
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 420, damping: 32 }
      }
      className="pointer-events-none absolute -inset-1 z-20"
      style={{
        filter: "drop-shadow(0 0 6px rgba(var(--primary-rgb, 255, 90, 54), 0.65))",
      }}
    >
      <span className="absolute top-0 left-0 h-1 w-1 border-t-[1.5px] border-l-[1.5px] border-primary" />
      <span className="absolute top-0 right-0 h-1 w-1 border-t-[1.5px] border-r-[1.5px] border-primary" />
      <span className="absolute bottom-0 left-0 h-1 w-1 border-b-[1.5px] border-l-[1.5px] border-primary" />
      <span className="absolute right-0 bottom-0 h-1 w-1 border-r-[1.5px] border-b-[1.5px] border-primary" />
    </motion.span>
  );
}

export function SystemHero({
  onSelectSkill,
  onOpenTerminal,
  asteroidOriginRef,
}: {
  onSelectSkill?: (skill: string) => void;
  onOpenTerminal?: () => void;
  asteroidOriginRef?: React.MutableRefObject<AsteroidOrigin | null>;
}) {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [scrambleColor, setScrambleColor] = useState("#FF5A36");
  const [hoveredAction, setHoveredAction] = useState<HeroActionId | null>(null);
  const reduceMotion = useReducedMotion() ?? false;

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
      className="relative flex min-h-[82dvh] w-full flex-col justify-center overflow-hidden bg-transparent px-4 pt-24 pb-6 text-white sm:min-h-dvh sm:justify-end sm:px-8 sm:pt-20 sm:pb-10"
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

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center sm:justify-end">
        {/* Minimal 3D Globe softly fading behind the hero name */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative z-10 -mb-6 flex w-full items-center justify-center sm:-mb-20 lg:-mb-24"
        >
          <TechHalfGlobe
            onSelectSkill={onSelectSkill}
            asteroidOriginRef={asteroidOriginRef}
          />
        </motion.div>

        {/* Name & Social/Email Icons Anchored Low */}
        <div className="relative z-20 flex w-full max-w-5xl flex-col items-center text-center">
          {/* Hero Headline (<DecryptedText />) */}
          <h1 className="text-center font-display text-[clamp(1.95rem,7.8vw,5.4rem)] leading-[1.02] font-bold tracking-tight text-white">
            <span className="block overflow-hidden">
              <motion.span
                initial={reduceMotion ? false : { y: "100%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="block"
              >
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
              </motion.span>
            </span>
          </h1>

          <div className="mt-4 max-w-2xl overflow-hidden">
            <motion.p
              initial={reduceMotion ? false : { y: "100%" }}
              animate={{ y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.55,
                delay: reduceMotion ? 0 : 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-sm leading-[1.6] tracking-wide text-[#A1A1AA] sm:text-base"
            >
              &ldquo;{PROFILE.quote}&rdquo;
            </motion.p>
          </div>

          {/* Social & Email Icon Links */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
              delay: reduceMotion ? 0 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            onMouseLeave={() => setHoveredAction(null)}
            className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
          >
            {(
              [
                {
                  id: "github" as const,
                  href: PROFILE.github,
                  external: true,
                  ariaLabel: "GitHub",
                  title: "GitHub — adityapraja",
                  icon: <SiGithub className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />,
                },
                {
                  id: "linkedin" as const,
                  href: PROFILE.linkedin,
                  external: true,
                  ariaLabel: "LinkedIn",
                  title: "LinkedIn — adityaprajapati13",
                  icon: <FaLinkedin className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />,
                },
                {
                  id: "leetcode" as const,
                  href: PROFILE.leetcode,
                  external: true,
                  ariaLabel: "LeetCode",
                  title: "LeetCode — adityapraja",
                  icon: <SiLeetcode className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />,
                },
                {
                  id: "email" as const,
                  href: `mailto:${PROFILE.email}`,
                  external: false,
                  ariaLabel: `Email ${PROFILE.email}`,
                  title: PROFILE.email,
                  icon: <MdMailOutline className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />,
                },
              ] as const
            ).map((item) => (
              <a
                key={item.id}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                aria-label={item.ariaLabel}
                title={item.title}
                onMouseEnter={() => setHoveredAction(item.id)}
                onFocus={() => setHoveredAction(item.id)}
                onBlur={() => setHoveredAction(null)}
                className="relative flex h-11 w-11 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary motion-reduce:transform-none motion-reduce:transition-none sm:h-12 sm:w-12"
              >
                {hoveredAction === item.id && (
                  <HeroActionBrackets reduceMotion={reduceMotion} />
                )}
                {item.icon}
              </a>
            ))}

            {onOpenTerminal && (
              <motion.button
                type="button"
                onClick={onOpenTerminal}
                onMouseEnter={() => setHoveredAction("terminal")}
                onFocus={() => setHoveredAction("terminal")}
                onBlur={() => setHoveredAction(null)}
                aria-label="Open interactive TUI terminal"
                title="Open Interactive Terminal (` or click)"
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 500, damping: 28 }
                }
                className="group relative inline-flex h-11 cursor-pointer items-center gap-2 border border-primary/65 bg-primary/12 px-3.5 font-mono text-xs font-bold tracking-wider text-white uppercase transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-[#0A0A0C] motion-reduce:transform-none motion-reduce:transition-none sm:h-12 sm:px-4"
              >
                {hoveredAction === "terminal" && (
                  <HeroActionBrackets reduceMotion={reduceMotion} />
                )}
                <span className="text-primary transition-colors group-hover:text-[#0A0A0C]">
                  &gt;_
                </span>
                <span>Terminal</span>
              </motion.button>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
