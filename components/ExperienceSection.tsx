"use client";

import React from "react";
import { motion } from "motion/react";
import { EXPERIENCE_ROLES } from "@/lib/portfolio-data";
import { FastfetchCard } from "./FastfetchCard";
import { SectionHeader } from "./SectionHeader";

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8"
    >
      <SectionHeader id="experience-heading" sectionName="experience" />

      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        {/* Roles Timeline */}
        <div className="relative flex flex-col gap-5 border-l border-[#27272A] pl-6 sm:pl-8">
          {EXPERIENCE_ROLES.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: idx * 0.08 }}
              whileHover={{ x: 4 }}
              className={`relative flex flex-col gap-3 border bg-[#0A0A0C] p-5 transition-colors ${
                item.highlight
                  ? "border-[#FF5A36]/55 hover:border-[#FF5A36]"
                  : "border-[#27272A] hover:border-[#756A9F]/80"
              }`}
            >
              {/* Square timeline marker */}
              <span
                aria-hidden="true"
                className={`absolute top-6 -left-[29px] h-2.5 w-2.5 border border-[#0A0A0C] sm:-left-[37px] ${
                  item.highlight ? "bg-[#FF5A36]" : "bg-[#756A9F]"
                }`}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-semibold">
                <span className="text-[#FF5A36]">
                  {item.period} {"//"} {item.organization}
                </span>
                <span className="border border-[#27272A] bg-white/[0.02] px-2.5 py-0.5 text-[11px] text-[#A1A1AA]">
                  {item.scope}
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-white">
                {item.role}
              </h3>

              <p className="text-sm leading-[1.6] text-[#A1A1AA]">
                {item.summary}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#27272A] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#A1A1AA]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>

        {/* Fastfetch System Summary + LinkedIn & Resume Actions */}
        <FastfetchCard />
      </div>
    </section>
  );
}
