"use client";

import React, { useMemo } from "react";
import LogoLoop from "./LogoLoop";
import { SectionHeader } from "./SectionHeader";
import { SkillGraph } from "./SkillGraph";
import { TechIcon } from "./TechIcons";
import { SKILLS } from "@/lib/portfolio-data";

export function SkillsSection({
  highlightedSkill,
  onClearHighlight,
}: {
  highlightedSkill: string | null;
  onClearHighlight: () => void;
}) {
  const techLogos = useMemo(
    () =>
      SKILLS.map((skill, idx) => ({
        node: <TechIcon name={skill.name} className="h-7 w-7" />,
        title: skill.name,
        hoverColor: idx % 2 === 0 ? "#FF5A36" : "#756A9F",
      })),
    []
  );

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8"
    >
      <SectionHeader
        id="skills-heading"
        sectionName="skills"
        className="mb-8 text-center"
      />

      {/* React Bits LogoLoop just above the Skill Graph */}
      <div className="mb-8 w-full">
        <LogoLoop
          logos={techLogos}
          speed={80}
          direction="left"
          logoHeight={28}
          gap={48}
          hoverSpeed={0}
          scaleOnHover
          magnify={0.4}
          labels="hover"
          muted={0.35}
          fadeOut
          ariaLabel="Technology stack"
        />
      </div>

      <SkillGraph
        highlightedSkill={highlightedSkill}
        onClearHighlight={onClearHighlight}
      />
    </section>
  );
}
