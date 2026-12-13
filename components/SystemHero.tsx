"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import DecryptedText from "./DecryptedText";
import { TechHalfGlobe } from "./TechHalfGlobe";
import { PROFILE } from "@/lib/portfolio-data";

export function SystemHero({
  onSelectSkill,
}: {
  onSelectSkill?: (skill: string) => void;
}) {
  const [glowPos, setGlowPos] = useState({ x: 50, y: 45 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setGlowPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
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
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-[background] duration-300"
        style={{
          background: `radial-gradient(520px circle at ${glowPos.x}% ${glowPos.y}%, rgba(255, 90, 54, 0.11), rgba(117, 106, 159, 0.06) 40%, transparent 72%)`,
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
              scrambleColor="#FF5A36"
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
              className="flex h-12 w-12 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-[#FF5A36] hover:text-[#FF5A36]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn — adityaprajapati13"
              className="flex h-12 w-12 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-[#FF5A36] hover:text-[#FF5A36]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
              </svg>
            </a>

            <a
              href={PROFILE.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LeetCode"
              title="LeetCode — adityapraja"
              className="flex h-12 w-12 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-[#FF5A36] hover:text-[#FF5A36]"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
              </svg>
            </a>

            <a
              href={`mailto:${PROFILE.email}`}
              aria-label={`Email ${PROFILE.email}`}
              title={PROFILE.email}
              className="flex h-12 w-12 items-center justify-center border border-[#27272A] bg-[#0A0A0C] text-[#A1A1AA] transition-all hover:-translate-y-0.5 hover:border-[#FF5A36] hover:text-[#FF5A36]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-5 w-5" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" />
                <path d="M3 7L12 13L21 7" />
              </svg>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
