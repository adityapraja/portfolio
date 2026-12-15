"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

interface CommitEntry {
  sha: string;
  repo: string;
  message: string;
  date: string;
  url: string;
}

const REPOS = [
  { owner: "adityapraja", name: "StudyForge" },
  { owner: "adityapraja", name: "capacity-connect" },
] as const;

const FALLBACK_LOGS: CommitEntry[] = [
  {
    sha: "main",
    repo: "StudyForge",
    message: "Server-authoritative focus tracker, PostgreSQL migrations & 124 Vitest tests",
    date: "",
    url: "https://github.com/adityapraja/StudyForge",
  },
  {
    sha: "main",
    repo: "capacity-connect",
    message: "Next.js App Router portal optimization, BullMQ + Redis workers & CI gate",
    date: "",
    url: "https://github.com/adityapraja/capacity-connect",
  },
];

function formatRelativeDate(iso: string): string {
  if (!iso) return "";
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 0) return "";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

let cachedCommits: CommitEntry[] | null = null;
let cachedMode: "live" | "cached" | null = null;
const GIT_CACHE_KEY = "portfolio_git_commits_v1";
const GIT_CACHE_TTL_MS = 60 * 60 * 1000;

export function GitActivityStrip() {
  const reduceMotion = useReducedMotion() ?? false;
  const [commits, setCommits] = useState<CommitEntry[]>(() => cachedCommits ?? FALLBACK_LOGS);
  const [sourceMode, setSourceMode] = useState<"syncing" | "live" | "cached">(
    () => cachedMode ?? "syncing"
  );

  useEffect(() => {
    if (cachedMode !== null) return;
    try {
      const raw = window.sessionStorage.getItem(GIT_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { data: CommitEntry[]; expiresAt: number };
        if (Date.now() < parsed.expiresAt && parsed.data.length > 0) {
          cachedCommits = parsed.data;
          cachedMode = "live";
          const raf = window.requestAnimationFrame(() => {
            setCommits(parsed.data);
            setSourceMode("live");
          });
          return () => window.cancelAnimationFrame(raf);
        }
        window.sessionStorage.removeItem(GIT_CACHE_KEY);
      }
    } catch {
      // Ignore storage errors
    }

    const controller = new AbortController();

    async function loadCommits() {
      try {
        const results = await Promise.all(
          REPOS.map(async (repo) => {
            const res = await fetch(
              `https://api.github.com/repos/${repo.owner}/${repo.name}/commits?per_page=2`,
              {
                signal: controller.signal,
                headers: { Accept: "application/vnd.github+json" },
              }
            );
            if (!res.ok) return [] as CommitEntry[];
            const data = (await res.json()) as Array<{
              sha?: string;
              html_url?: string;
              commit?: {
                message?: string;
                author?: { date?: string };
              };
            }>;
            return data.map((item) => ({
              sha: (item.sha ?? "HEAD").slice(0, 7),
              repo: repo.name,
              message: (item.commit?.message ?? "").split("\n")[0] || "Update repository",
              date: item.commit?.author?.date ?? "",
              url: item.html_url ?? `https://github.com/${repo.owner}/${repo.name}`,
            }));
          })
        );

        const merged = results
          .flat()
          .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
          .slice(0, 4);

        if (merged.length > 0) {
          cachedCommits = merged;
          cachedMode = "live";
          try {
            window.sessionStorage.setItem(
              GIT_CACHE_KEY,
              JSON.stringify({ data: merged, expiresAt: Date.now() + GIT_CACHE_TTL_MS })
            );
          } catch {
            // Ignore storage errors
          }
          setCommits(merged);
          setSourceMode("live");
        } else {
          cachedMode = "cached";
          setSourceMode("cached");
        }
      } catch {
        if (!controller.signal.aborted) {
          cachedMode = "cached";
          setSourceMode("cached");
        }
      }
    }

    loadCommits();
    return () => controller.abort();
  }, []);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduceMotion ? 0 : 0.4 }}
      className="mx-auto mt-8 max-w-5xl border border-[#27272A] bg-[#0A0A0C]"
    >
      {/* Top Bar: systemctl status + git log header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] bg-white/[0.015] px-4 py-2.5 font-mono text-[11px] font-semibold">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-white">
            <span className="text-primary">$</span> git log --oneline -n {commits.length}
          </span>
          <span className="hidden text-[#27272A] sm:inline">|</span>
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 bg-primary" />
              studyforge.prod
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 bg-accent" />
              capacity-connect.prod
            </span>
          </div>
        </div>

        <span
          className={`border px-2 py-0.5 text-[10px] tracking-wider uppercase ${
            sourceMode === "live"
              ? "border-primary/60 text-primary"
              : "border-[#27272A] text-[#A1A1AA]"
          }`}
        >
          {sourceMode === "live"
            ? "systemctl: live"
            : sourceMode === "syncing"
              ? "syncing git..."
              : "repo summary"}
        </span>
      </div>

      {/* Commit Rows */}
      <div className="divide-y divide-[#27272A]/70 font-mono text-xs">
        {commits.map((entry, idx) => {
          const age = formatRelativeDate(entry.date);
          return (
            <a
              key={`${entry.repo}-${entry.sha}-${idx}`}
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-1 px-4 py-2.5 transition-colors hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="shrink-0 text-primary">{entry.sha}</span>
                <span className="shrink-0 border border-[#27272A] px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                  {entry.repo}
                </span>
                <span className="truncate text-[#A1A1AA] transition-colors group-hover:text-white">
                  {entry.message}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2 text-[10px] text-[#A1A1AA]">
                {age && <span>{age}</span>}
                <span aria-hidden="true" className="text-primary opacity-70 group-hover:opacity-100">
                  ↗
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </motion.div>
  );
}
