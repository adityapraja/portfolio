"use client";

import React from "react";
import { motion } from "motion/react";

interface SectionHeaderProps {
  id: string;
  sectionName: string;
  className?: string;
}

export function SectionHeader({
  id,
  sectionName,
  className = "mb-10 text-center",
}: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className={className}
    >
      <h2
        id={id}
        className="inline-flex flex-wrap items-baseline justify-center gap-x-2.5 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl"
      >
        <span className="text-[#A1A1AA]">adityapraja</span>
        <span className="text-[#FF5A36]">$</span>
        <span className="text-white">{sectionName}</span>
        <span
          aria-hidden="true"
          className="animate-cursor-blink ml-0.5 inline-block h-[0.78em] w-[0.48em] translate-y-[0.06em] bg-[#FF5A36]"
        />
      </h2>
    </motion.div>
  );
}
