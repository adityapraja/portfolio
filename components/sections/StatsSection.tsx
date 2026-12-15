"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PROFILE } from "@/lib/portfolio-data";
import { SectionHeader } from "../ui/SectionHeader";
import { SectionContent, useSectionSequence } from "../ui/SectionSequence";

interface GitHubStats {
  publicRepos: number;
  followers: number;
  totalStars: number;
  languages: Array<{ name: string; pct: number; color: string }>;
  recentRepos: Array<{ name: string; language: string | null; url: string }>;
}

interface LeetCodeStats {
  ranking: number | null;
  solved: { all: number; easy: number; medium: number; hard: number };
  totals: { all: number; easy: number; medium: number; hard: number };
}

const STATS_CACHE_TTL_MS = 60 * 60 * 1000;
const GH_CACHE_KEY = "portfolio_stats_gh_v1";
const LC_CACHE_KEY = "portfolio_stats_lc_v1";

function readSessionCache<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: T; expiresAt: number };
    if (Date.now() < parsed.expiresAt) return parsed.data;
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeSessionCache<T>(key: string, data: T): void {
  try {
    window.sessionStorage.setItem(
      key,
      JSON.stringify({ data, expiresAt: Date.now() + STATS_CACHE_TTL_MS })
    );
  } catch {
    // Ignore storage errors
  }
}

const LANG_COLORS = ["var(--primary)", "var(--accent)", "#FFFFFF", "#A1A1AA"];

const FALLBACK_GITHUB_REPOS = [
  { name: "StudyForge", language: "JavaScript", url: "https://github.com/adityapraja/StudyForge" },
  { name: "capacity-connect", language: "JavaScript", url: "https://github.com/adityapraja/capacity-connect" },
];

export function StatsSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const { headerComplete } = useSectionSequence("stats");
  const sectionRef = useRef<HTMLElement | null>(null);
  const [gh, setGh] = useState<GitHubStats | null>(null);
  const [ghState, setGhState] = useState<"syncing" | "live" | "offline">("syncing");

  const [lc, setLc] = useState<LeetCodeStats | null>(null);
  const [lcState, setLcState] = useState<"syncing" | "live" | "offline">("syncing");

  useEffect(() => {
    if (!headerComplete) return;

    const controller = new AbortController();
    let started = false;

    async function loadGitHub() {
      const cachedGh = readSessionCache<GitHubStats>(GH_CACHE_KEY);
      if (cachedGh) {
        await Promise.resolve();
        if (!controller.signal.aborted) {
          setGh(cachedGh);
          setGhState("live");
        }
        return;
      }
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${PROFILE.handle}`, {
            signal: controller.signal,
            headers: { Accept: "application/vnd.github+json" },
          }),
          fetch(
            `https://api.github.com/users/${PROFILE.handle}/repos?per_page=30&sort=pushed`,
            {
              signal: controller.signal,
              headers: { Accept: "application/vnd.github+json" },
            }
          ),
        ]);

        if (!userRes.ok) {
          setGhState("offline");
          return;
        }

        const user = (await userRes.json()) as {
          public_repos?: number;
          followers?: number;
        };

        const repos = reposRes.ok
          ? ((await reposRes.json()) as Array<{
            name: string;
            language: string | null;
            stargazers_count?: number;
            fork?: boolean;
            html_url: string;
          }>)
          : [];

        const ownRepos = repos.filter((r) => !r.fork);
        const totalStars = ownRepos.reduce(
          (sum, r) => sum + (r.stargazers_count ?? 0),
          0
        );

        const langCounts = new Map<string, number>();
        for (const repo of ownRepos) {
          if (!repo.language) continue;
          langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
        }

        const totalLangRepos = Array.from(langCounts.values()).reduce(
          (a, b) => a + b,
          0
        );

        const languages = Array.from(langCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([name, count], idx) => ({
            name,
            pct: totalLangRepos > 0 ? Math.round((count / totalLangRepos) * 100) : 0,
            color: LANG_COLORS[idx % LANG_COLORS.length],
          }));

        const nextGh: GitHubStats = {
          publicRepos: user.public_repos ?? ownRepos.length,
          followers: user.followers ?? 0,
          totalStars,
          languages,
          recentRepos: ownRepos.slice(0, 2).map((r) => ({
            name: r.name,
            language: r.language,
            url: r.html_url,
          })),
        };
        writeSessionCache(GH_CACHE_KEY, nextGh);
        setGh(nextGh);
        setGhState("live");
      } catch {
        if (!controller.signal.aborted) {
          setGhState("offline");
        }
      }
    }

    async function loadLeetCode() {
      const cachedLc = readSessionCache<LeetCodeStats>(LC_CACHE_KEY);
      if (cachedLc) {
        await Promise.resolve();
        if (!controller.signal.aborted) {
          setLc(cachedLc);
          setLcState("live");
        }
        return;
      }
      try {
        const res = await fetch("/api/leetcode", { signal: controller.signal });
        if (res.ok) {
          const data = (await res.json()) as {
            ok?: boolean;
            ranking?: number | null;
            solved?: { all: number; easy: number; medium: number; hard: number };
            totals?: { all: number; easy: number; medium: number; hard: number };
          };

          if (data.ok && data.solved && data.totals) {
            const nextLc: LeetCodeStats = {
              ranking: data.ranking ?? null,
              solved: data.solved,
              totals: data.totals,
            };
            writeSessionCache(LC_CACHE_KEY, nextLc);
            setLc(nextLc);
            setLcState("live");
            return;
          }
        }
      } catch {
        // Fall through to browser mirror fallback
      }

      try {
        const mirrorRes = await fetch(
          `https://leetcode-stats-api.herokuapp.com/${PROFILE.handle}`,
          { signal: controller.signal }
        );
        if (mirrorRes.ok) {
          const mirror = (await mirrorRes.json()) as {
            status?: string;
            totalSolved?: number;
            totalQuestions?: number;
            easySolved?: number;
            totalEasy?: number;
            mediumSolved?: number;
            totalMedium?: number;
            hardSolved?: number;
            totalHard?: number;
            ranking?: number;
          };

          if (mirror.status === "success") {
            const nextLc: LeetCodeStats = {
              ranking: mirror.ranking ?? null,
              solved: {
                all: mirror.totalSolved ?? 0,
                easy: mirror.easySolved ?? 0,
                medium: mirror.mediumSolved ?? 0,
                hard: mirror.hardSolved ?? 0,
              },
              totals: {
                all: mirror.totalQuestions ?? 0,
                easy: mirror.totalEasy ?? 0,
                medium: mirror.totalMedium ?? 0,
                hard: mirror.totalHard ?? 0,
              },
            };
            writeSessionCache(LC_CACHE_KEY, nextLc);
            setLc(nextLc);
            setLcState("live");
            return;
          }
        }
      } catch {
        // Ignore offline fallback error
      }

      if (!controller.signal.aborted) {
        setLcState("offline");
      }
    }

    const triggerLoads = () => {
      if (started) return;
      started = true;
      loadGitHub();
      loadLeetCode();
    };

    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      triggerLoads();
      return () => controller.abort();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          triggerLoads();
        }
      },
      { rootMargin: "350px 0px" }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [headerComplete]);

  const lcBuckets = lc
    ? [
      {
        label: "Easy",
        solved: lc.solved.easy,
        total: Math.max(1, lc.totals.easy),
        color: "var(--accent)",
      },
      {
        label: "Medium",
        solved: lc.solved.medium,
        total: Math.max(1, lc.totals.medium),
        color: "var(--primary)",
      },
      {
        label: "Hard",
        solved: lc.solved.hard,
        total: Math.max(1, lc.totals.hard),
        color: "#FFFFFF",
      },
    ]
    : [
      { label: "Easy", solved: 0, total: 1, color: "var(--accent)" },
      { label: "Medium", solved: 0, total: 1, color: "var(--primary)" },
      { label: "Hard", solved: 0, total: 1, color: "#FFFFFF" },
    ];

  const recentRepos = gh?.recentRepos.length ? gh.recentRepos : FALLBACK_GITHUB_REPOS;

  return (
    <section
      ref={sectionRef}
      id="stats"
      aria-labelledby="stats-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-12 sm:px-8 sm:py-14"
    >
      <SectionHeader id="stats-heading" sectionName="stats" />

      <SectionContent sectionId="stats">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
        {/* GitHub Stats Panel */}
        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.42 }}
          className="flex flex-col justify-between border border-[#27272A] bg-[#0A0A0C] transition-colors hover:border-primary/60"
        >
          {/* Terminal Top Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-[#27272A] bg-white/[0.015] px-4 py-2.5 font-mono text-[11px] font-semibold">
            <span className="truncate text-white">
              <span className="text-primary">$</span> gh api users/{PROFILE.handle}
            </span>
            <span
              className={`shrink-0 border px-2 py-0.5 text-[10px] tracking-wider uppercase ${ghState === "live"
                ? "border-primary/60 text-primary"
                : "border-[#27272A] text-[#A1A1AA]"
                }`}
            >
              {ghState === "live"
                ? "live"
                : ghState === "syncing"
                  ? "syncing..."
                  : "profile"}
            </span>
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            {/* Key Counters */}
            <div className="grid grid-cols-3 gap-2 font-mono sm:gap-3">
              <div className="border border-[#27272A] bg-white/[0.015] p-2.5 sm:p-3">
                <div className="text-[10px] text-[#A1A1AA] uppercase">Repos</div>
                <div className="mt-1 font-display text-lg font-bold text-white tabular-nums sm:text-xl">
                  {gh ? gh.publicRepos : "—"}
                </div>
              </div>
              <div className="border border-[#27272A] bg-white/[0.015] p-2.5 sm:p-3">
                <div className="text-[10px] text-[#A1A1AA] uppercase">Stars</div>
                <div className="mt-1 font-display text-lg font-bold text-primary tabular-nums sm:text-xl">
                  {gh ? gh.totalStars : "—"}
                </div>
              </div>
              <div className="border border-[#27272A] bg-white/[0.015] p-2.5 sm:p-3">
                <div className="truncate text-[10px] text-[#A1A1AA] uppercase">Followers</div>
                <div className="mt-1 font-display text-lg font-bold text-accent tabular-nums sm:text-xl">
                  {gh ? gh.followers : "—"}
                </div>
              </div>
            </div>

            {/* Language Distribution Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px] font-semibold">
                <span className="text-[#A1A1AA] uppercase">Top Languages</span>
                <span className="text-accent">
                  {gh?.languages.length
                    ? `${gh.languages.length} primary`
                    : "TypeScript · JS"}
                </span>
              </div>

              <div className="flex h-2 w-full overflow-hidden border border-[#27272A] bg-white/[0.02]">
                {(gh?.languages.length
                  ? gh.languages
                  : [
                    { name: "JavaScript", pct: 55, color: "var(--primary)" },
                    { name: "TypeScript", pct: 35, color: "var(--accent)" },
                    { name: "Python", pct: 10, color: "#FFFFFF" },
                  ]
                ).map((lang) => (
                  <div
                    key={lang.name}
                    style={{ width: `${Math.max(lang.pct, 4)}%`, backgroundColor: lang.color }}
                    title={`${lang.name}: ${lang.pct}%`}
                    className="h-full"
                  />
                ))}
              </div>

              <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] text-[#A1A1AA]">
                {(gh?.languages.length
                  ? gh.languages
                  : [
                    { name: "JavaScript", pct: 55, color: "var(--primary)" },
                    { name: "TypeScript", pct: 35, color: "var(--accent)" },
                    { name: "Python", pct: 10, color: "#FFFFFF" },
                  ]
                ).map((lang) => (
                  <span key={lang.name} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5"
                      style={{ backgroundColor: lang.color }}
                    />
                    <span className="text-white">{lang.name}</span>
                    {gh?.languages.length ? <span>{lang.pct}%</span> : null}
                  </span>
                ))}
              </div>
            </div>

            {/* Recent Repositories */}
            <div className="space-y-1.5 border-t border-[#27272A] pt-3.5 font-mono text-xs">
              <div className="text-[10px] font-semibold text-[#A1A1AA] uppercase">
                Active Repositories
              </div>
              <div className="flex flex-wrap gap-2">
                {recentRepos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[#27272A] bg-white/[0.02] px-2.5 py-1 text-[11px] text-white transition-colors hover:border-primary hover:text-primary"
                  >
                    <span>{repo.name}</span>
                    {repo.language && (
                      <span className="text-[10px] text-accent">
                        · {repo.language}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#27272A] bg-white/[0.015] px-4 py-2.5 font-mono text-[11px] font-semibold">
            <span className="text-[#A1A1AA]">@{PROFILE.handle}</span>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary transition-colors hover:text-primary-hover"
            >
              Open GitHub ↗
            </a>
          </div>
        </motion.article>

        {/* LeetCode Stats Panel */}
        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: reduceMotion ? 0 : 0.42,
            delay: reduceMotion ? 0 : 0.08,
          }}
          className="flex flex-col justify-between border border-[#27272A] bg-[#0A0A0C] transition-colors hover:border-accent/80"
        >
          {/* Terminal Top Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-[#27272A] bg-white/[0.015] px-4 py-2.5 font-mono text-[11px] font-semibold">
            <span className="truncate text-white">
              <span className="text-primary">$</span> leetcode --user {PROFILE.handle}
            </span>
            <span
              className={`shrink-0 border px-2 py-0.5 text-[10px] tracking-wider uppercase ${lcState === "live"
                ? "border-primary/60 text-primary"
                : "border-[#27272A] text-[#A1A1AA]"
                }`}
            >
              {lcState === "live"
                ? "live"
                : lcState === "syncing"
                  ? "syncing..."
                  : "profile"}
            </span>
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            {/* Total Solved + Rank Header */}
            <div className="grid grid-cols-2 gap-2.5 font-mono sm:gap-3">
              <div className="border border-[#27272A] bg-white/[0.015] p-2.5 sm:p-3">
                <div className="text-[10px] text-[#A1A1AA] uppercase">
                  Problems Solved
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-display text-lg font-bold text-white tabular-nums sm:text-xl">
                    {lc ? lc.solved.all : "—"}
                  </span>
                  {lc && (
                    <span className="text-[11px] text-[#A1A1AA] tabular-nums">
                      / {lc.totals.all}
                    </span>
                  )}
                </div>
              </div>

              <div className="border border-[#27272A] bg-white/[0.015] p-2.5 sm:p-3">
                <div className="text-[10px] text-[#A1A1AA] uppercase">
                  Global Rank
                </div>
                <div className="mt-1 truncate font-display text-lg font-bold text-accent tabular-nums sm:text-xl">
                  {lc?.ranking ? `#${lc.ranking.toLocaleString()}` : "—"}
                </div>
              </div>
            </div>

            {/* Difficulty Progress Bars */}
            <div className="space-y-3 font-mono text-xs">
              {lcBuckets.map((bucket) => {
                const ratio = lc
                  ? Math.min(100, Math.round((bucket.solved / bucket.total) * 100))
                  : 0;
                return (
                  <div key={bucket.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-white">
                        {bucket.label}
                      </span>
                      <span className="text-[#A1A1AA] tabular-nums">
                        {lc ? `${bucket.solved} / ${bucket.total}` : "Python · DSA"}
                      </span>
                    </div>
                    <div className="h-2 w-full border border-[#27272A] bg-white/[0.02]">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: lc ? `${Math.max(ratio, bucket.solved > 0 ? 3 : 0)}%` : "0%",
                          backgroundColor: bucket.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#27272A] bg-white/[0.015] px-4 py-2.5 font-mono text-[11px] font-semibold">
            <span className="text-[#A1A1AA]">u/{PROFILE.handle} · Python</span>
            <a
              href={PROFILE.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent transition-colors hover:text-white"
            >
              Open LeetCode ↗
            </a>
          </div>
        </motion.article>
      </div>
      </SectionContent>
    </section>
  );
}
