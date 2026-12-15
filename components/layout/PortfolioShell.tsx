"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll } from "motion/react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SystemHero } from "../sections/SystemHero";
import { ProjectsSection } from "../sections/ProjectsSection";
import { SkillsSection } from "../sections/SkillsSection";
import { StatsSection } from "../sections/StatsSection";
import { ExperienceSection } from "../sections/ExperienceSection";
import { ContactSection } from "../sections/ContactSection";
import type { AsteroidOrigin } from "../widgets/TechHalfGlobe";
import { GlobeAsteroidBridge } from "../widgets/GlobeAsteroidBridge";
import {
  SectionSequenceProvider,
  useSectionSequence,
} from "../ui/SectionSequence";
import { smoothScrollTo } from "@/lib/smooth-scroll";
import {
  applyThemePreset,
  isThemePresetId,
  THEME_STORAGE_KEY,
} from "@/lib/theme-presets";

const CommandPalette = dynamic(
  () => import("../overlays/CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);
const TerminalModal = dynamic(
  () => import("../overlays/TerminalModal").then((m) => m.TerminalModal),
  { ssr: false }
);

const SECTION_IDS = ["hero", "projects", "skills", "stats", "experience", "contact"] as const;

export function PortfolioShell() {
  return (
    <SectionSequenceProvider>
      <PortfolioShellContent />
    </SectionSequenceProvider>
  );
}

function PortfolioShellContent() {
  const { skipTo } = useSectionSequence("projects");
  const { scrollYProgress } = useScroll();
  const [highlightedSkill, setHighlightedSkill] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalMounted, setTerminalMounted] = useState(false);
  const [asteroidDocked, setAsteroidDocked] = useState(false);
  const asteroidOriginRef = useRef<AsteroidOrigin | null>(null);
  const scrollLockUntilRef = useRef(0);
  const stateRef = useRef({
    activeSection: "hero",
    paletteOpen: false,
    terminalOpen: false,
  });

  useEffect(() => {
    stateRef.current.activeSection = activeSection;
    stateRef.current.paletteOpen = paletteOpen;
    stateRef.current.terminalOpen = terminalOpen;
  }, [activeSection, paletteOpen, terminalOpen]);

  const openPalette = useCallback(() => {
    setPaletteMounted(true);
    setPaletteOpen(true);
  }, []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openTerminal = useCallback(() => {
    setTerminalMounted(true);
    setTerminalOpen(true);
  }, []);
  const closeTerminal = useCallback(() => setTerminalOpen(false), []);
  const clearHighlight = useCallback(() => setHighlightedSkill(null), []);

  const navigateToSection = useCallback((id: string) => {
    const normalized = SECTION_IDS.includes(id as (typeof SECTION_IDS)[number])
      ? id
      : id === "fastfetch"
        ? "experience"
        : "hero";
    setActiveSection(normalized);
    skipTo(normalized);
    scrollLockUntilRef.current = performance.now() + 620;
    smoothScrollTo(id);
  }, [skipTo]);

  const handleSelectSkill = useCallback(
    (skill: string) => {
      setHighlightedSkill(skill);
      navigateToSection("skills");
    },
    [navigateToSection]
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isThemePresetId(saved)) {
        applyThemePreset(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    const sectionEls = SECTION_IDS.flatMap((id) => {
      const el = document.getElementById(id);
      return el ? [[id, el] as const] : [];
    });

    const syncActiveSection = () => {
      rafId = 0;
      if (performance.now() < scrollLockUntilRef.current) return;

      const doc = document.documentElement;
      if (window.scrollY < 48) {
        setActiveSection((prev) => (prev === "hero" ? prev : "hero"));
        return;
      }

      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 24) {
        setActiveSection((prev) => (prev === "contact" ? prev : "contact"));
        return;
      }

      const thresholdY = Math.max(150, window.innerHeight * 0.36);
      let current = "hero";

      for (const [id, el] of sectionEls) {
        if (el.getBoundingClientRect().top <= thresholdY) {
          current = id;
        }
      }

      setActiveSection((prev) => (prev === current ? prev : current));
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
    window.addEventListener("pointerdown", releaseLockOnManualInput, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("wheel", releaseLockOnManualInput);
      window.removeEventListener("touchstart", releaseLockOnManualInput);
      window.removeEventListener("pointerdown", releaseLockOnManualInput);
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

      const { paletteOpen: isPalette, terminalOpen: isTerm, activeSection: currentSection } =
        stateRef.current;
      if (isPalette || isTerm || isTypingTarget(e.target)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;

      if (e.key === "`") {
        e.preventDefault();
        setTerminalOpen(true);
        return;
      }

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
          SECTION_IDS.indexOf(currentSection as (typeof SECTION_IDS)[number])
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
  }, [navigateToSection]);

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col overflow-x-clip bg-[#0A0A0C] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5"
      >
        <motion.div
          className="h-full origin-left transform-gpu bg-primary"
          style={{ scaleX: scrollYProgress }}
        />
      </div>

      {/* Continuous subtle scattered dot canvas spanning all sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transform-gpu"
        style={{
          contain: "strict",
          backgroundImage: [
            "radial-gradient(rgba(232, 244, 248, 0.05) 1px, transparent 1px)",
            "radial-gradient(rgba(var(--primary-rgb, 255, 90, 54), 0.055) 1px, transparent 1px)",
            "radial-gradient(rgba(232, 244, 248, 0.035) 1px, transparent 1px)",
            "radial-gradient(rgba(var(--accent-rgb, 117, 106, 159), 0.045) 1px, transparent 1px)",
          ].join(", "),
          backgroundSize: "19px 19px, 37px 37px, 59px 59px, 83px 83px",
          backgroundPosition: "0 0, 11px 17px, 29px 7px, 41px 31px",
        }}
      />

      <Navbar
        activeId={activeSection}
        onSelectSection={navigateToSection}
        onOpenPalette={openPalette}
      />

      <main className="relative z-10 flex flex-1 flex-col">
        <SystemHero
          onSelectSkill={handleSelectSkill}
          onOpenTerminal={openTerminal}
          asteroidOriginRef={asteroidOriginRef}
        />
        <ProjectsSection
          onSelectSkill={handleSelectSkill}
          asteroidDocked={asteroidDocked}
        />
        <SkillsSection
          highlightedSkill={highlightedSkill}
          onClearHighlight={clearHighlight}
        />
        <StatsSection />
        <ExperienceSection />
        <ContactSection />
      </main>

      <div className="relative z-10">
        <Footer
          activeSection={activeSection}
          onSelectSection={navigateToSection}
          onOpenPalette={openPalette}
        />
      </div>

      {(paletteMounted || paletteOpen) && (
        <CommandPalette
          open={paletteOpen}
          onClose={closePalette}
          activeSection={activeSection}
          onNavigateSection={navigateToSection}
          onSelectSkill={handleSelectSkill}
          onOpenTerminal={openTerminal}
        />
      )}

      {(terminalMounted || terminalOpen) && (
        <TerminalModal
          open={terminalOpen}
          onClose={closeTerminal}
          onNavigateSection={navigateToSection}
          onSelectSkill={handleSelectSkill}
        />
      )}

      <GlobeAsteroidBridge
        iconName="Docker"
        originRef={asteroidOriginRef}
        targetId="projects-heading-cursor"
        onDockedChange={setAsteroidDocked}
      />

    </div>
  );
}
