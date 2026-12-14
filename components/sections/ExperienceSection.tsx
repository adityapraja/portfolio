"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EDUCATION, EXPERIENCE_ROLES } from "@/lib/portfolio-data";
import { SectionHeader } from "../ui/SectionHeader";
import { FastfetchCard } from "../widgets/FastfetchCard";
import { TimelineAsteroidRail } from "../widgets/TimelineAsteroidRail";

export function ExperienceSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [litMask, setLitMask] = useState(0);

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20"
    >
      <SectionHeader id="experience-heading" sectionName="experience" />

      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        {/* Education Card */}
        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.42 }}
          className="flex flex-col gap-1.5 border border-primary/50 bg-[#0A0A0C] p-3.5 transition-colors hover:border-primary sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-semibold">
            <span className="text-primary">
              EDUCATION {"//"} {EDUCATION.status.toUpperCase()}
            </span>
            <span className="border border-[#27272A] bg-white/[0.02] px-2 py-0.5 text-[10px] text-[#A1A1AA]">
              Undergraduate
            </span>
          </div>

          <h3 className="font-display text-base font-bold text-white sm:text-lg">
            {EDUCATION.degree}
          </h3>

          <p className="text-xs leading-[1.5] text-[#A1A1AA]">
            {EDUCATION.institution}
          </p>
        </motion.article>

        {/* Roles Timeline */}
        <div
          ref={timelineRef}
          className="relative flex flex-col gap-3.5 border-l border-[#27272A] pl-6 sm:pl-8"
        >
          <TimelineAsteroidRail
            containerRef={timelineRef}
            dotRefs={dotRefs}
            dotCount={EXPERIENCE_ROLES.length}
            onLitChange={setLitMask}
          />
          {EXPERIENCE_ROLES.map((item, idx) => {
            const isLit = reduceMotion || Boolean(litMask & (1 << idx));
            return (
              <div key={item.id} className="relative">
                {/* Square timeline marker anchored strictly on the border-l rail */}
                <span
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className={`absolute top-[18px] -left-[29.5px] z-10 h-2.5 w-2.5 border border-[#0A0A0C] transition-all duration-200 sm:-left-[37.5px] ${
                    isLit
                      ? item.highlight
                        ? "scale-115 bg-primary shadow-[0_0_12px_rgba(var(--primary-rgb,255,90,54),0.8)]"
                        : "scale-110 bg-accent shadow-[0_0_10px_rgba(var(--accent-rgb,117,106,159),0.75)]"
                      : "scale-90 bg-[#27272A]"
                  }`}
                />

                <motion.article
                  initial={reduceMotion ? false : { opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.42,
                    delay: reduceMotion ? 0 : idx * 0.08,
                  }}
                  whileHover={reduceMotion ? undefined : { x: 4 }}
                  className={`relative flex flex-col gap-1.5 border bg-[#0A0A0C] p-3.5 transition-colors sm:p-4 ${
                    item.highlight
                      ? "border-primary/55 hover:border-primary"
                      : "border-[#27272A] hover:border-accent/80"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-semibold">
                    <span className="text-primary">
                      {item.period} {"//"} {item.organization}
                    </span>
                    <span className="border border-[#27272A] bg-white/[0.02] px-2 py-0.5 text-[10px] text-[#A1A1AA]">
                      {item.scope}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold text-white sm:text-lg">
                    {item.role}
                  </h3>

                  <p className="text-xs leading-[1.55] text-[#A1A1AA]">
                    {item.summary}
                  </p>

                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="border border-[#27272A] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A1A1AA]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.article>
              </div>
            );
          })}
        </div>

        {/* Fastfetch System Summary + LinkedIn & Resume Actions */}
        <FastfetchCard />
      </div>
    </section>
  );
}
