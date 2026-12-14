"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  EDUCATION,
  EXPERIENCE_ROLES,
  PROFILE,
  PROJECTS,
  SKILLS,
} from "@/lib/portfolio-data";
import { copyToClipboard } from "@/lib/clipboard";
import {
  applyThemePreset,
  isThemePresetId,
  THEME_PRESETS,
} from "@/lib/theme-presets";

type LineTone = "prompt" | "heading" | "accent" | "text" | "muted" | "error";

interface TerminalLine {
  id: string;
  tone: LineTone;
  text: string;
  href?: string;
}

interface TerminalEntry {
  id: string;
  lines: TerminalLine[];
}

const KNOWN_COMMANDS = [
  "help",
  "whoami",
  "about",
  "education",
  "fastfetch",
  "neofetch",
  "skills",
  "projects",
  "cat studyforge",
  "cat capacity-connect",
  "experience",
  "contact",
  "socials",
  "copy email",
  "theme",
  "uname",
  "pwd",
  "cd",
  "clear",
  "exit",
] as const;

const QUICK_COMMANDS = [
  "help",
  "whoami",
  "about",
  "education",
  "fastfetch",
  "projects",
  "skills",
  "experience",
  "contact",
  "theme",
  "clear",
] as const;

const ASCII_LOGO = [
  "      /\\      ",
  "     /  \\     ",
  "    /\\   \\    ",
  "   /  __  \\   ",
  "  /  /  \\  \\  ",
  " /__/    \\__\\ ",
];

function createWelcomeEntry(): TerminalEntry {
  return {
    id: "welcome",
    lines: [
      {
        id: "w-1",
        tone: "heading",
        text: `adityapraja@linux — Interactive Portfolio TUI`,
      },
      {
        id: "w-2",
        tone: "muted",
        text: `Type "help" or click any command pill below. Tab autocompletes, ↑/↓ navigates history, Esc exits.`,
      },
    ],
  };
}

export function TerminalModal({
  open,
  onClose,
  onNavigateSection,
  onSelectSkill,
}: {
  open: boolean;
  onClose: () => void;
  onNavigateSection?: (id: string) => void;
  onSelectSkill?: (skill: string) => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <TerminalDialog
          onClose={onClose}
          onNavigateSection={onNavigateSection}
          onSelectSkill={onSelectSkill}
        />
      )}
    </AnimatePresence>
  );
}

function TerminalDialog({
  onClose,
  onNavigateSection,
  onSelectSkill,
}: {
  onClose: () => void;
  onNavigateSection?: (id: string) => void;
  onSelectSkill?: (skill: string) => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const [entries, setEntries] = useState<TerminalEntry[]>(() => [
    createWelcomeEntry(),
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) {
      scroller.scrollTop = scroller.scrollHeight;
    }
  }, [entries]);

  const nextId = (prefix: string) => {
    seqRef.current += 1;
    return `${prefix}-${seqRef.current}`;
  };

  const pushOutput = (cmd: string, lines: Array<Omit<TerminalLine, "id">>) => {
    const entryId = nextId("e");
    setEntries((prev) => [
      ...prev,
      {
        id: entryId,
        lines: [
          { id: `${entryId}-p`, tone: "prompt", text: `adityapraja@linux:~$ ${cmd}` },
          ...lines.map((line, i) => ({ ...line, id: `${entryId}-${i}` })),
        ],
      },
    ]);
  };

  const runCommand = async (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    setHistory((prev) => (prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed]));
    setHistoryIdx(-1);
    setInput("");

    const lower = trimmed.toLowerCase();
    const parts = lower.split(/\s+/);
    const base = parts[0];
    const arg = parts.slice(1).join(" ");

    if (base === "clear" || base === "cls") {
      setEntries([]);
      return;
    }

    if (base === "exit" || base === "quit" || base === "q") {
      onClose();
      return;
    }

    if (base === "help" || base === "?") {
      pushOutput(trimmed, [
        { tone: "heading", text: "AVAILABLE COMMANDS" },
        { tone: "text", text: "  whoami                Identity, role & core focus" },
        { tone: "text", text: "  about                 Engineering overview, education & leadership" },
        { tone: "text", text: "  education             Degree, college & current academic year" },
        { tone: "text", text: "  fastfetch             Arch-style developer specs readout" },
        { tone: "text", text: "  projects              Featured repositories & live deployments" },
        { tone: "text", text: "  cat <project>         Inspect 'studyforge' or 'capacity-connect'" },
        { tone: "text", text: "  skills [category]     Languages, Frameworks, Databases, Infra" },
        { tone: "text", text: "  trace <skill>         Jump to skill node in interactive graph" },
        { tone: "text", text: "  experience            VCET Hackathon & CSI VCET timeline" },
        { tone: "text", text: "  contact / socials     Email, GitHub, LinkedIn, LeetCode" },
        { tone: "text", text: "  copy email            Copy email address to clipboard" },
        { tone: "text", text: "  theme [preset]        default | gruvbox | phosphor | cyber" },
        { tone: "text", text: "  cd <section>          Jump to hero, projects, skills, stats, experience, contact" },
        { tone: "text", text: "  uname | pwd | clear | exit" },
      ]);
      return;
    }

    if (base === "whoami") {
      pushOutput(trimmed, [
        { tone: "heading", text: `${PROFILE.name} (${PROFILE.handle})` },
        { tone: "accent", text: PROFILE.role },
        { tone: "text", text: PROFILE.summary },
        { tone: "muted", text: `Core stack: ${PROFILE.coreStack.join(" · ")}` },
      ]);
      return;
    }

    if (base === "about") {
      pushOutput(trimmed, [
        { tone: "heading", text: `ABOUT // ${PROFILE.name.toUpperCase()}` },
        { tone: "text", text: PROFILE.summary },
        {
          tone: "text",
          text: "Shipped full-stack products with server-authoritative PostgreSQL/Express APIs, Next.js App Router portals, Redis + BullMQ workers, Docker Compose, and GitHub Actions CI.",
        },
        {
          tone: "text",
          text: `Education: ${EDUCATION.degree} — ${EDUCATION.institution} (${EDUCATION.status}).`,
        },
        {
          tone: "accent",
          text: "Leadership: Deputy Head at VCET Hackathon (3rd Year) after Technical Team Member roles at VCET Hackathon & CSI VCET.",
        },
        { tone: "muted", text: "Daily driver: Arch Linux + Neovim / VS Code." },
      ]);
      return;
    }

    if (base === "education" || base === "edu") {
      pushOutput(trimmed, [
        { tone: "heading", text: "EDUCATION" },
        { tone: "accent", text: `${EDUCATION.degree} (${EDUCATION.status})` },
        { tone: "text", text: EDUCATION.institution },
      ]);
      return;
    }

    if (base === "fastfetch" || base === "neofetch") {
      const specs = [
        `user   : ${PROFILE.handle}@archlinux`,
        `role   : ${PROFILE.role}`,
        `edu    : ${EDUCATION.shortDegree} · ${EDUCATION.shortInstitution} (${EDUCATION.status})`,
        `stack  : ${PROFILE.coreStack.join(" · ")}`,
        `repos  : StudyForge · capacity-connect`,
        `status : exit 0 — open to internships & builds`,
      ];
      pushOutput(trimmed, [
        ...ASCII_LOGO.map((line, i) => ({
          tone: (i < 4 ? "heading" : "accent") as LineTone,
          text: `${line}   ${specs[i] ?? ""}`,
        })),
        { tone: "muted", text: "                 i use arch btw" },
      ]);
      return;
    }

    if (base === "projects" || base === "ls") {
      if (arg && arg !== "projects" && arg !== "-la") {
        pushOutput(trimmed, [
          { tone: "error", text: `ls: cannot access '${arg}': try 'projects' or 'cat studyforge'` },
        ]);
        return;
      }
      const lines: Array<Omit<TerminalLine, "id">> = [
        { tone: "heading", text: `PROJECTS (${PROJECTS.length})` },
      ];
      for (const p of PROJECTS) {
        lines.push({
          tone: "accent",
          text: `${p.code}  ${p.name} — ${p.tagline}`,
        });
        lines.push({
          tone: "text",
          text: `        stack: ${p.stack.join(", ")}`,
        });
        lines.push({
          tone: "muted",
          text: `        repo: ${p.repoUrl}`,
          href: p.repoUrl,
        });
        if (p.liveUrl) {
          lines.push({
            tone: "muted",
            text: `        live: ${p.liveUrl}`,
            href: p.liveUrl,
          });
        }
      }
      lines.push({
        tone: "muted",
        text: "Tip: run 'cat studyforge' or 'cat capacity-connect' for architecture details.",
      });
      pushOutput(trimmed, lines);
      return;
    }

    if (base === "cat") {
      const target = PROJECTS.find(
        (p) =>
          p.id === arg ||
          p.name.toLowerCase() === arg ||
          p.id.replace("-", "") === arg.replace("-", "")
      );
      if (!target) {
        pushOutput(trimmed, [
          {
            tone: "error",
            text: `cat: '${arg || "(empty)"}': No such project. Try 'cat studyforge' or 'cat capacity-connect'.`,
          },
        ]);
        return;
      }
      pushOutput(trimmed, [
        { tone: "heading", text: `${target.code} // ${target.name}` },
        { tone: "accent", text: `${target.role} (${target.teamContext})` },
        { tone: "text", text: `Problem: ${target.problem}` },
        { tone: "text", text: `Trade-off: ${target.tradeoff}` },
        { tone: "muted", text: `Verification: ${target.verification}` },
        { tone: "muted", text: `Source: ${target.repoUrl}`, href: target.repoUrl },
      ]);
      return;
    }

    if (base === "skills") {
      const categories = ["Languages", "Frameworks", "Databases", "Infrastructure"] as const;
      const filteredCats = arg
        ? categories.filter((c) => c.toLowerCase().includes(arg))
        : [...categories];

      if (filteredCats.length === 0) {
        pushOutput(trimmed, [
          {
            tone: "error",
            text: `No category matching '${arg}'. Try languages, frameworks, databases, infrastructure.`,
          },
        ]);
        return;
      }

      const lines: Array<Omit<TerminalLine, "id">> = [];
      for (const cat of filteredCats) {
        const items = SKILLS.filter((s) => s.category === cat);
        lines.push({ tone: "heading", text: `[${cat.toUpperCase()}]` });
        for (const s of items) {
          lines.push({
            tone: "text",
            text: `  ${s.name.padEnd(16, " ")} :: ${s.proof}`,
          });
        }
      }
      pushOutput(trimmed, lines);
      return;
    }

    if (base === "trace") {
      const match = SKILLS.find(
        (s) => s.name.toLowerCase() === arg || s.name.toLowerCase().includes(arg)
      );
      if (!arg || !match) {
        pushOutput(trimmed, [
          {
            tone: "error",
            text: `trace: unknown skill '${arg}'. Run 'skills' to view available nodes.`,
          },
        ]);
        return;
      }
      onClose();
      window.setTimeout(() => onSelectSkill?.(match.name), 60);
      return;
    }

    if (base === "experience") {
      const lines: Array<Omit<TerminalLine, "id">> = [
        { tone: "heading", text: "EXPERIENCE TIMELINE" },
      ];
      for (const role of EXPERIENCE_ROLES) {
        lines.push({
          tone: "accent",
          text: `${role.period} // ${role.organization} — ${role.role} (${role.scope})`,
        });
        lines.push({ tone: "text", text: `  ${role.summary}` });
      }
      pushOutput(trimmed, lines);
      return;
    }

    if (base === "contact" || base === "socials") {
      pushOutput(trimmed, [
        { tone: "heading", text: "DIRECT CHANNELS" },
        { tone: "text", text: `  Email    : ${PROFILE.email}`, href: `mailto:${PROFILE.email}` },
        { tone: "text", text: `  GitHub   : ${PROFILE.github}`, href: PROFILE.github },
        { tone: "text", text: `  LinkedIn : ${PROFILE.linkedin}`, href: PROFILE.linkedin },
        { tone: "text", text: `  LeetCode : ${PROFILE.leetcode}`, href: PROFILE.leetcode },
      ]);
      return;
    }

    if (lower === "copy email") {
      const ok = await copyToClipboard(PROFILE.email);
      pushOutput(trimmed, [
        {
          tone: ok ? "heading" : "error",
          text: ok
            ? `Copied ${PROFILE.email} to clipboard (exit 0)`
            : `Clipboard access blocked — email: ${PROFILE.email}`,
        },
      ]);
      return;
    }

    if (base === "theme") {
      if (!arg) {
        pushOutput(trimmed, [
          { tone: "heading", text: "THEME PRESETS (usage: theme <name>)" },
          ...Object.values(THEME_PRESETS).map((p) => ({
            tone: "text" as LineTone,
            text: `  ${p.id.padEnd(10, " ")} :: ${p.description}`,
          })),
        ]);
        return;
      }
      if (!isThemePresetId(arg)) {
        pushOutput(trimmed, [
          {
            tone: "error",
            text: `Unknown theme '${arg}'. Available: default, gruvbox, phosphor, cyber`,
          },
        ]);
        return;
      }
      const preset = applyThemePreset(arg);
      pushOutput(trimmed, [
        {
          tone: "heading",
          text: `Applied theme '${preset.id}' (${preset.primary} / ${preset.accent})`,
        },
      ]);
      return;
    }

    if (base === "cd" || base === "goto") {
      const valid = ["hero", "projects", "skills", "stats", "experience", "contact"];
      const dest = arg === "~" || arg === "" ? "hero" : arg;
      if (!valid.includes(dest)) {
        pushOutput(trimmed, [
          {
            tone: "error",
            text: `cd: '${dest}' not found. Valid targets: ~, projects, skills, stats, experience, contact`,
          },
        ]);
        return;
      }
      onClose();
      window.setTimeout(() => onNavigateSection?.(dest), 60);
      return;
    }

    if (base === "uname") {
      pushOutput(trimmed, [
        {
          tone: "text",
          text: "Linux adityapraja-arch 6.12.0-arch1 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux",
        },
      ]);
      return;
    }

    if (base === "pwd") {
      pushOutput(trimmed, [{ tone: "text", text: "/home/adityapraja/portfolio" }]);
      return;
    }

    if (base === "arch" || base === "btw") {
      pushOutput(trimmed, [{ tone: "accent", text: "i use arch btw" }]);
      return;
    }

    pushOutput(trimmed, [
      {
        tone: "error",
        text: `zsh: command not found: ${base}. Type 'help' for available commands.`,
      },
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      void runCommand(input);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIndex =
        historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIndex);
      setInput(history[nextIndex]);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx === -1) return;
      if (historyIdx >= history.length - 1) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const nextIndex = historyIdx + 1;
        setHistoryIdx(nextIndex);
        setInput(history[nextIndex]);
      }
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = KNOWN_COMMANDS.find((cmd) => cmd.startsWith(q));
      if (match) {
        setInput(match);
      }
    }
  };

  const toneClass: Record<LineTone, string> = {
    prompt: "text-white font-bold",
    heading: "text-primary font-bold",
    accent: "text-accent font-semibold",
    text: "text-zinc-200",
    muted: "text-[#A1A1AA]",
    error: "text-rose-400",
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.3 }}
      onClick={onClose}
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Interactive Portfolio TUI Terminal"
        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.99 }}
        transition={{
          duration: reduceMotion ? 0 : 0.3,
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.focus();
        }}
        className="flex h-[min(86dvh,640px)] w-full max-w-4xl flex-col border border-[#27272A] bg-[#0A0A0C] font-mono shadow-[0_24px_90px_rgba(0,0,0,0.95)]"
      >
        {/* Top TUI Titlebar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#27272A] bg-white/[0.02] px-3 py-2 text-[11px] font-semibold sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 bg-primary px-2 py-0.5 font-bold text-[#0A0A0C]">
              TUI // zsh
            </span>
            <span className="truncate text-white">adityapraja@linux:~/portfolio</span>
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
            className="shrink-0 cursor-pointer border border-[#27272A] px-2.5 py-0.5 text-[10px] text-[#A1A1AA] transition-colors hover:border-primary hover:text-white"
          >
            EXIT [ESC]
          </motion.button>
        </div>

        {/* TUI Status Bar + Quick Command Pills */}
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto border-b border-[#27272A] bg-white/[0.01] px-3 py-2 text-[10px] sm:flex-wrap sm:px-4">
          <span className="mr-1 shrink-0 font-semibold text-[#A1A1AA] uppercase">
            run:
          </span>
          {QUICK_COMMANDS.map((cmd) => (
            <motion.button
              key={cmd}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void runCommand(cmd);
                inputRef.current?.focus();
              }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 500, damping: 28 }
              }
              className="shrink-0 cursor-pointer border border-[#27272A] bg-[#0A0A0C] px-2 py-0.5 font-semibold text-zinc-200 transition-colors hover:border-primary hover:text-primary"
            >
              {cmd}
            </motion.button>
          ))}
        </div>

        {/* Scrollable Real Terminal Buffer with Inline Prompt */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-xs leading-relaxed sm:px-5 sm:text-[13px]"
        >
          {entries.map((entry) => (
            <div key={entry.id} className="space-y-1">
              {entry.lines.map((line) => (
                <div
                  key={line.id}
                  className={`whitespace-pre-wrap break-words ${toneClass[line.tone]}`}
                >
                  {line.href ? (
                    <a
                      href={line.href}
                      target={line.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel={
                        line.href.startsWith("mailto:")
                          ? undefined
                          : "noopener noreferrer"
                      }
                      onClick={(e) => e.stopPropagation()}
                      className="underline decoration-[#27272A] underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                    >
                      {line.text} ↗
                    </a>
                  ) : (
                    line.text
                  )}
                </div>
              ))}
            </div>
          ))}

          {/* Inline Active Shell Prompt (flows naturally right below output) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
            <span className="shrink-0 font-bold select-none">
              <span className="text-primary">adityapraja</span>
              <span className="text-[#A1A1AA]">@</span>
              <span className="text-accent">linux</span>
              <span className="text-[#A1A1AA]">:</span>
              <span className="text-primary">~</span>
              <span className="text-white">$</span>
            </span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                entries.length <= 1 ? "whoami | about | projects | help" : ""
              }
              aria-label="Terminal command input"
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              className="min-w-[160px] flex-1 bg-transparent text-white caret-primary placeholder-[#A1A1AA]/40 outline-none"
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
