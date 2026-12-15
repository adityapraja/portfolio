"use client";

import { useEffect, useMemo, useState } from "react";
import LogoLoop from "../ui/LogoLoop";
import { SectionHeader } from "../ui/SectionHeader";
import { SectionContent } from "../ui/SectionSequence";
import { TechIcon } from "../ui/TechIcons";
import { SkillRadarGraph } from "../widgets/SkillRadarGraph";
import { SKILLS } from "@/lib/portfolio-data";
import { getActiveThemePreset, THEME_EVENT_NAME } from "@/lib/theme-presets";

export function SkillsSection({
  highlightedSkill,
  onClearHighlight,
}: {
  highlightedSkill: string | null;
  onClearHighlight: () => void;
}) {
  const [colors, setColors] = useState({ primary: "#FF5A36", accent: "#756A9F" });

  useEffect(() => {
    const sync = () => {
      const preset = getActiveThemePreset();
      setColors({ primary: preset.primary, accent: preset.accent });
    };
    sync();
    window.addEventListener(THEME_EVENT_NAME, sync);
    return () => window.removeEventListener(THEME_EVENT_NAME, sync);
  }, []);

  const techLogos = useMemo(
    () =>
      SKILLS.map((skill, idx) => ({
        node: <TechIcon name={skill.name} className="h-7 w-7" />,
        title: skill.name,
        hoverColor: idx % 2 === 0 ? colors.primary : colors.accent,
      })),
    [colors]
  );

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-12 sm:px-8 sm:py-14"
    >
      <SectionHeader
        id="skills-heading"
        sectionName="skills"
        className="mb-8 text-center"
      />

      <SectionContent sectionId="skills">
        <>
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

      <SkillRadarGraph
        highlightedSkill={highlightedSkill}
        onClearHighlight={onClearHighlight}
      />
        </>
      </SectionContent>
    </section>
  );
}
