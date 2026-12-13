"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PROFILE, PROJECTS, SKILLS } from "@/lib/portfolio-data";
import { copyToClipboard } from "@/lib/clipboard";
import { smoothScrollTo } from "@/lib/smooth-scroll";
import { applyThemePreset, THEME_PRESETS } from "@/lib/theme-presets";

interface CommandItem {
  id: string;
  cmd: string;
  hint: string;
  category: "NAV" | "THEME" | "SYSTEM" | "REPO" | "SKILL" | "LINK";
  keywords: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  activeSection,
  onNavigateSection,
  onSelectSkill,
  onOpenTerminal,
}: {
  open: boolean;
  onClose: () => void;
  activeSection: string;
  onNavigateSection?: (id: string) => void;
  onSelectSkill?: (skill: string) => void;
  onOpenTerminal?: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <CommandPaletteDialog
          onClose={onClose}
          activeSection={activeSection}
          onNavigateSection={onNavigateSection}
          onSelectSkill={onSelectSkill}
          onOpenTerminal={onOpenTerminal}
        />
      )}
    </AnimatePresence>
  );
}

function CommandPaletteDialog({
  onClose,
  activeSection,
  onNavigateSection,
  onSelectSkill,
  onOpenTerminal,
}: {
  onClose: () => void;
  activeSection: string;
  onNavigateSection?: (id: string) => void;
  onSelectSkill?: (skill: string) => void;
  onOpenTerminal?: () => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [output, setOutput] = useState<string[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const commands = useMemo<CommandItem[]>(() => {
    const navigate = (targetId: string) => {
      onClose();
      window.setTimeout(() => {
        if (onNavigateSection) {
          onNavigateSection(targetId);
        } else {
          smoothScrollTo(targetId);
        }
      }, 60);
    };

    const copyText = async (text: string, label: string) => {
      if (await copyToClipboard(text)) {
        setOutput([`$ copied -> ${text}`, `[status] ${label} copied to clipboard (exit 0)`]);
      } else {
        setOutput([`$ ${text}`, `[warn] clipboard blocked — select & copy manually`]);
      }
    };

    const openExternal = (url: string) => {
      window.open(url, "_blank", "noopener,noreferrer");
      onClose();
    };

    const base: CommandItem[] = [
      {
        id: "cd-hero",
        cmd: "cd ~",
        hint: "Jump to Hero / 3D Tech Globe",
        category: "NAV",
        keywords: "hero home top globe",
        run: () => navigate("hero"),
      },
      {
        id: "cd-projects",
        cmd: "cd projects",
        hint: "Jump to Projects & Git Activity",
        category: "NAV",
        keywords: "projects work portfolio studyforge capacity connect",
        run: () => navigate("projects"),
      },
      {
        id: "cd-skills",
        cmd: "cd skills",
        hint: "Jump to Skills & Linkage Graph",
        category: "NAV",
        keywords: "skills stack tech graph logoloop",
        run: () => navigate("skills"),
      },
      {
        id: "cd-stats",
        cmd: "cd stats",
        hint: "Jump to GitHub & LeetCode Stats",
        category: "NAV",
        keywords: "stats github leetcode repos solved",
        run: () => navigate("stats"),
      },
      {
        id: "cd-experience",
        cmd: "cd experience",
        hint: "Jump to Experience & Fastfetch",
        category: "NAV",
        keywords: "experience vcet csi hackathon roles resume",
        run: () => navigate("experience"),
      },
      {
        id: "cd-contact",
        cmd: "cd contact",
        hint: "Jump to Contact Form & Links",
        category: "NAV",
        keywords: "contact email message hire",
        run: () => navigate("contact"),
      },
      {
        id: "whoami",
        cmd: "whoami",
        hint: "Print developer identity & focus",
        category: "SYSTEM",
        keywords: "whoami fastfetch neofetch about info",
        run: () =>
          setOutput([
            `user   : ${PROFILE.handle} (${PROFILE.name})`,
            `role   : ${PROFILE.role}`,
            `stack  : ${PROFILE.coreStack.join(", ")}`,
            `repos  : ${PROJECTS.map((p) => p.name).join(", ")}`,
            `status : exit 0 (open to internships & builds)`,
          ]),
      },
      {
        id: "open-tui",
        cmd: "open terminal",
        hint: "Launch interactive portfolio TUI shell",
        category: "SYSTEM",
        keywords: "terminal tui shell bash zsh interactive about",
        run: () => {
          onClose();
          window.setTimeout(() => onOpenTerminal?.(), 60);
        },
      },
      {
        id: "fastfetch",
        cmd: "fastfetch",
        hint: "Jump to fastfetch readout in Experience",
        category: "SYSTEM",
        keywords: "fastfetch neofetch specs arch linux system",
        run: () => navigate("fastfetch"),
      },
      {
        id: "ls-projects",
        cmd: "ls -la projects",
        hint: "List featured repositories",
        category: "REPO",
        keywords: "ls projects repos list",
        run: () =>
          setOutput(
            PROJECTS.map(
              (p) => `${p.code}  ${p.name.padEnd(18, " ")} -> ${p.repoUrl}`
            )
          ),
      },
      ...PROJECTS.map((p) => ({
        id: `clone-${p.id}`,
        cmd: `git clone ${p.id}`,
        hint: `Copy clone command for ${p.name}`,
        category: "REPO" as const,
        keywords: `git clone ${p.id} ${p.name} repo`,
        run: () => copyText(`git clone ${p.repoUrl}.git`, `${p.name} clone cmd`),
      })),
      {
        id: "copy-email",
        cmd: "copy email",
        hint: PROFILE.email,
        category: "LINK",
        keywords: "email mail contact copy",
        run: () => copyText(PROFILE.email, "email address"),
      },
      {
        id: "open-github",
        cmd: "open github",
        hint: PROFILE.github,
        category: "LINK",
        keywords: "github git profile repos",
        run: () => openExternal(PROFILE.github),
      },
      {
        id: "open-linkedin",
        cmd: "open linkedin",
        hint: "LinkedIn Profile",
        category: "LINK",
        keywords: "linkedin profile career",
        run: () => openExternal(PROFILE.linkedin),
      },
      {
        id: "open-leetcode",
        cmd: "open leetcode",
        hint: "LeetCode Profile",
        category: "LINK",
        keywords: "leetcode dsa python problems",
        run: () => openExternal(PROFILE.leetcode),
      },
      ...Object.values(THEME_PRESETS).map((preset) => ({
        id: `theme-${preset.id}`,
        cmd: `theme ${preset.label}`,
        hint: preset.description,
        category: "THEME" as const,
        keywords: `theme color scheme palette ${preset.label} ${preset.description}`,
        run: () => {
          applyThemePreset(preset.id);
          setOutput([
            `$ export THEME=${preset.id}`,
            `[theme] applied ${preset.label}: primary=${preset.primary}, accent=${preset.accent}`,
          ]);
        },
      })),
      {
        id: "clear",
        cmd: "clear",
        hint: "Clear terminal output buffer",
        category: "SYSTEM",
        keywords: "clear cls reset",
        run: () => setOutput(null),
      },
    ];

    const skillItems: CommandItem[] = SKILLS.map((skill) => ({
      id: `skill-${skill.name.toLowerCase()}`,
      cmd: `trace ${skill.name.toLowerCase()}`,
      hint: `${skill.category} · Trace node in Skill Graph`,
      category: "SKILL",
      keywords: `skill trace ${skill.name} ${skill.category}`,
      run: () => {
        onClose();
        window.setTimeout(() => onSelectSkill?.(skill.name), 60);
      },
    }));

    return [...base, ...skillItems];
  }, [onClose, onNavigateSection, onOpenTerminal, onSelectSkill]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 14);
    return commands.filter(
      (item) =>
        item.cmd.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const safeIdx = filtered.length > 0 ? Math.min(selectedIdx, filtered.length - 1) : 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIdx((prev) => (prev + 1) % filtered.length);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setSelectedIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const q = query.trim().toLowerCase();
      if (q === "help") {
        setOutput([
          "commands: cd ~ | cd projects | cd skills | cd stats | cd experience | cd contact",
          "theme   : theme default | theme gruvbox | theme phosphor | theme cyber",
          "system  : whoami | fastfetch | ls -la projects | git clone <repo> | clear",
          "actions : copy email | open github | open linkedin | trace <skill>",
        ]);
        return;
      }
      const target = filtered[safeIdx];
      if (target) {
        target.run();
      } else if (q) {
        setOutput([`zsh: command not found: ${query.trim()}`, `type 'help' or pick an action below`]);
      }
    }
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.3 }}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-sm sm:pt-28"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Terminal Command Palette"
        initial={reduceMotion ? false : { opacity: 0, y: -10, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99 }}
        transition={{
          duration: reduceMotion ? 0 : 0.3,
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl border border-[#27272A] bg-[#0A0A0C] shadow-[0_24px_80px_rgba(0,0,0,0.9)]"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-[#27272A] bg-white/[0.015] px-4 py-2 font-mono text-[11px] font-semibold">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-primary" />
            <span className="text-white">adityapraja@linux</span>
            <span className="text-accent">#{activeSection}</span>
          </div>
          <motion.button
            type="button"
            onClick={onClose}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 500, damping: 28 }
            }
            className="cursor-pointer border border-[#27272A] px-2 py-0.5 text-[10px] text-[#A1A1AA] transition-colors hover:border-primary hover:text-white"
          >
            ESC
          </motion.button>
        </div>

        {/* Prompt Input */}
        <div className="flex items-center gap-2.5 border-b border-[#27272A] px-4 py-3 font-mono text-sm">
          <span className="font-bold text-primary">$</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command (cd projects, whoami, git clone, trace docker)..."
            aria-label="Command input"
            className="w-full bg-transparent text-white placeholder-[#A1A1AA]/55 outline-none"
          />
        </div>

        {/* Terminal Output Buffer (when a shell command prints output) */}
        {output && (
          <div className="border-b border-[#27272A] bg-white/[0.02] px-4 py-3 font-mono text-xs leading-relaxed text-zinc-200">
            {output.map((line, i) => (
              <div key={i} className="break-all">
                {line}
              </div>
            ))}
          </div>
        )}

        {/* Filtered Command List */}
        <div className="max-h-72 overflow-y-auto divide-y divide-[#27272A]/50 font-mono text-xs">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center text-[#A1A1AA]">
              No matching commands. Try <span className="text-primary">help</span>,{" "}
              <span className="text-primary">whoami</span>, or{" "}
              <span className="text-primary">cd projects</span>.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === safeIdx;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => item.run()}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 500, damping: 28 }
                  }
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                    selected ? "bg-primary/15 text-white" : "text-[#A1A1AA] hover:bg-white/[0.02]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={selected ? "text-primary" : "text-[#27272A]"}>
                      ▸
                    </span>
                    <span className="shrink-0 font-bold text-white">{item.cmd}</span>
                    <span className="truncate text-[11px] text-[#A1A1AA]">
                      {item.hint}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 border px-1.5 py-0.5 text-[9px] font-semibold tracking-wider ${
                      selected
                        ? "border-primary/60 text-primary"
                        : "border-[#27272A] text-accent"
                    }`}
                  >
                    {item.category}
                  </span>
                </motion.button>
              );
            })
          )}
        </div>

        {/* Bottom Keybind Hint Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] bg-white/[0.015] px-4 py-2 font-mono text-[10px] text-[#A1A1AA]">
          <span>↑↓ select · Enter run · type &quot;help&quot;</span>
          <span>Global: Ctrl+K · j/k · 0-5</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
