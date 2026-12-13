"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CommandPalette } from "./CommandPalette";
import { Navbar } from "./Navbar";
import { SystemHero } from "./SystemHero";
import { ProjectsSection } from "./ProjectsSection";
import { SkillsSection } from "./SkillsSection";
import { StatsSection } from "./StatsSection";
import { ExperienceSection } from "./ExperienceSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { SectionTransition } from "./SectionTransition";
import { smoothScrollTo } from "@/lib/smooth-scroll";

const SECTION_IDS = ["hero", "projects", "skills", "stats", "experience", "contact"] as const;

export function PortfolioShell() {
  const [highlightedSkill, setHighlightedSkill] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const scrollLockUntilRef = useRef(0);

  const navigateToSection = useCallback((id: string) => {
    const normalized = SECTION_IDS.includes(id as (typeof SECTION_IDS)[number])
      ? id
      : id === "fastfetch"
        ? "experience"
        : "hero";
    setActiveSection(normalized);
    scrollLockUntilRef.current = performance.now() + 900;
    smoothScrollTo(id);
  }, []);

  const handleSelectSkill = useCallback(
    (skill: string) => {
      setHighlightedSkill(skill);
      navigateToSection("skills");
    },
    [navigateToSection]
  );

  useEffect(() => {
    let rafId = 0;

    const syncActiveSection = () => {
      rafId = 0;
      if (performance.now() < scrollLockUntilRef.current) return;

      const doc = document.documentElement;
      if (window.scrollY < 48) {
        setActiveSection("hero");
        return;
      }

      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 24) {
        setActiveSection("contact");
        return;
      }

      const thresholdY = Math.max(150, window.innerHeight * 0.36);
      let current: string = "hero";

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= thresholdY) {
          current = id;
        }
      }

      setActiveSection(current);
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncActiveSection);
      }
    };

    const releaseLockOnManualInput = () => {
      scrollLockUntilRef.current = 0;
      scheduleSync();
    };

    scheduleSync();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    window.addEventListener("wheel", releaseLockOnManualInput, { passive: true });
    window.addEventListener("touchstart", releaseLockOnManualInput, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("wheel", releaseLockOnManualInput);
      window.removeEventListener("touchstart", releaseLockOnManualInput);
    };
  }, []);

  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (paletteOpen || isTypingTarget(e.target)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;

      if (e.key === "/") {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }

      if (e.key >= "0" && e.key <= "5") {
        const target = SECTION_IDS[Number(e.key)];
        if (target) {
          e.preventDefault();
          navigateToSection(target);
        }
        return;
      }

      if (e.key === "j" || e.key === "k") {
        e.preventDefault();
        const currentIdx = Math.max(
          0,
          SECTION_IDS.indexOf(activeSection as (typeof SECTION_IDS)[number])
        );
        const nextIdx =
          e.key === "j"
            ? Math.min(SECTION_IDS.length - 1, currentIdx + 1)
            : Math.max(0, currentIdx - 1);
        navigateToSection(SECTION_IDS[nextIdx]);
        return;
      }

      if (e.key === "g") {
        e.preventDefault();
        navigateToSection("hero");
        return;
      }

      if (e.key === "G") {
        e.preventDefault();
        navigateToSection("contact");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSection, navigateToSection, paletteOpen]);

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col bg-[#0A0A0C] text-white">
      {/* Continuous subtle scattered dot canvas spanning all sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: [
            "radial-gradient(rgba(232, 244, 248, 0.05) 1px, transparent 1px)",
            "radial-gradient(rgba(255, 90, 54, 0.055) 1px, transparent 1px)",
            "radial-gradient(rgba(232, 244, 248, 0.035) 1px, transparent 1px)",
            "radial-gradient(rgba(117, 106, 159, 0.045) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "19px 19px, 37px 37px, 59px 59px, 83px 83px",
          backgroundPosition: "0 0, 11px 17px, 29px 7px, 41px 31px",
        }}
      />

      <Navbar
        activeId={activeSection}
        onSelectSection={navigateToSection}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main className="relative z-10 flex flex-1 flex-col">
        <SystemHero onSelectSkill={handleSelectSkill} />
        <SectionTransition>
          <ProjectsSection onSelectSkill={handleSelectSkill} />
        </SectionTransition>
        <SectionTransition>
          <SkillsSection
            highlightedSkill={highlightedSkill}
            onClearHighlight={() => setHighlightedSkill(null)}
          />
        </SectionTransition>
        <SectionTransition>
          <StatsSection />
        </SectionTransition>
        <SectionTransition>
          <ExperienceSection />
        </SectionTransition>
        <SectionTransition>
          <ContactSection />
        </SectionTransition>
      </main>

      <div className="relative z-10">
        <Footer
          activeSection={activeSection}
          onSelectSection={navigateToSection}
          onOpenPalette={() => setPaletteOpen(true)}
        />
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        activeSection={activeSection}
        onNavigateSection={navigateToSection}
        onSelectSkill={handleSelectSkill}
      />
    </div>
  );
}
