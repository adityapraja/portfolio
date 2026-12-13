export interface ProjectItem {
  id: string;
  code: string;
  name: string;
  tagline: string;
  role: string;
  teamContext: string;
  problem: string;
  tradeoff: string;
  highlights: string[];
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
  verification: string;
}

export interface SkillProof {
  name: string;
  category: "Languages" | "Frameworks" | "Databases" | "Infrastructure";
  proof: string;
  projects: string[];
}

export interface ExperienceRole {
  id: string;
  period: string;
  organization: string;
  role: string;
  scope: string;
  summary: string;
  tags: string[];
  highlight?: boolean;
}

export const PROFILE = {
  name: "Aditya Prajapati",
  handle: "adityapraja",
  role: "Full-Stack Developer & DevOps",
  coreStack: ["React", "Next.js", "Node.js", "PostgreSQL", "Docker"],
  summary:
    "Building server-authoritative web applications, containerized full-stack systems, and clean developer interfaces.",
  email: "adityapraja07@gmail.com",
  github: "https://github.com/adityapraja",
  linkedin: "https://www.linkedin.com/in/adityaprajapati13/",
  leetcode: "https://leetcode.com/u/adityapraja/",
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: "studyforge",
    code: "PRJ_01",
    name: "StudyForge",
    tagline: "Honesty-first study habit tracker & competitive leaderboard platform",
    role: "Lead Contributor · Frontend, API & Docker",
    teamContext: "4-contributor team repository (27 commits)",
    problem:
      "Generic study trackers trust client-side timers and manual logs, making focus streaks and competitive leaderboards trivial to spoof.",
    tradeoff:
      "Enforced server clock authority and ACID PostgreSQL transactions instead of client timers, separating verified timer sessions (verified: true) from unverified manual entries so rankings reflect real focus.",
    highlights: [
      "Timezone-aware midnight session splitting with HTTP 409 overlap protection and 12h/16h anti-cheat caps.",
      "Built the React 19 + Vite UI, dark mode, dot-matrix surfaces, and full-stack Docker Compose setup.",
      "Backed by 124 automated Vitest + Supertest integration tests across 19 suites and GitHub Actions CI.",
    ],
    stack: [
      "React",
      "JavaScript",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Docker",
      "GitHub Actions",
      "Vercel",
    ],
    repoUrl: "https://github.com/adityapraja/StudyForge",
    liveUrl: "https://studyforge.adityapraja.in/",
    verification: "124 tests passing across 19 Vitest suites · Live production deployment",
  },
  {
    id: "capacity-connect",
    code: "PRJ_02",
    name: "Capacity Connect",
    tagline: "Digital capacity building & learning management portal",
    role: "Core Contributor · Next.js Frontend Optimization & CI",
    teamContext: "3-member engineering team (35 commits)",
    problem:
      "Coordinating assessments, file uploads, background notifications, and role-based access in one portal often leads to brittle monolith coupling and flaky releases.",
    tradeoff:
      "Migrated the client to Next.js App Router while isolating async email/PDF jobs in BullMQ + Redis workers alongside a MongoDB replica set (rs0) for transactional integrity.",
    highlights: [
      "Optimized the Next.js App Router frontend, upgraded core dependencies, and resolved jsdom/Vitest Node 22 test compatibility.",
      "Hardened linting, formatting, and deployment documentation integrated with GitHub Actions CI gates.",
      "Paired REST services (Express 5, Winston, Sentry, Swagger) with Playwright E2E and Docker Compose.",
    ],
    stack: [
      "Next.js",
      "React",
      "JavaScript",
      "Node.js",
      "Express",
      "MongoDB",
      "Redis",
      "Docker",
      "GitHub Actions",
      "Vercel",
    ],
    repoUrl: "https://github.com/adityapraja/capacity-connect",
    liveUrl: "https://capacity-connect-khaki-theta.vercel.app",
    verification: "Playwright E2E, Vitest/Jest suites & CI Gate workflow",
  },
];

export const SKILLS: SkillProof[] = [
  // Languages
  {
    name: "TypeScript",
    category: "Languages",
    proof: "Typed Next.js 16 App Router portfolio, canvas engines, and strict compiler checks.",
    projects: ["Portfolio"],
  },
  {
    name: "JavaScript",
    category: "Languages",
    proof: "ES modules across Express 5 APIs, React 19 clients, and interactive UI components.",
    projects: ["StudyForge", "Capacity Connect"],
  },
  {
    name: "SQL",
    category: "Languages",
    proof: "Ordered schema migrations, check constraints, and leaderboard ranking queries.",
    projects: ["StudyForge"],
  },
  {
    name: "Python",
    category: "Languages",
    proof: "Algorithmic problem solving and scripting utilities.",
    projects: ["DSA"],
  },

  // Frameworks & Runtime
  {
    name: "React",
    category: "Frameworks",
    proof: "Component architecture, focus timer state recovery, and interactive canvas integration.",
    projects: ["StudyForge", "Capacity Connect"],
  },
  {
    name: "Next.js",
    category: "Frameworks",
    proof: "App Router portal optimization, static prerendering, and SSR composition.",
    projects: ["Capacity Connect", "Portfolio"],
  },
  {
    name: "Node.js",
    category: "Frameworks",
    proof: "Server-authoritative REST APIs, background workers, and Vitest/Supertest suites.",
    projects: ["StudyForge", "Capacity Connect"],
  },
  {
    name: "Express",
    category: "Frameworks",
    proof: "Express 5 routing, Zod request validation, Helmet, rate limiting, and central error handling.",
    projects: ["StudyForge", "Capacity Connect"],
  },

  // Databases & Cache
  {
    name: "PostgreSQL",
    category: "Databases",
    proof: "ACID study session transactions, 4 schema migrations, and anti-cheat audit queries.",
    projects: ["StudyForge"],
  },
  {
    name: "MongoDB",
    category: "Databases",
    proof: "Replica set (rs0) data modeling with Mongoose, seed scripts, and integrity checks.",
    projects: ["Capacity Connect"],
  },
  {
    name: "Redis",
    category: "Databases",
    proof: "Backed BullMQ worker queues for asynchronous portal notifications and jobs.",
    projects: ["Capacity Connect"],
  },

  // Infrastructure & DevOps
  {
    name: "Docker",
    category: "Infrastructure",
    proof: "Containerized full-stack services, Postgres 16 Alpine, MongoDB rs0, and Redis via Compose.",
    projects: ["StudyForge", "Capacity Connect"],
  },
  {
    name: "GitHub Actions",
    category: "Infrastructure",
    proof: "Automated lint, unit/integration test suites, Playwright E2E, and PR validation gates.",
    projects: ["StudyForge", "Capacity Connect"],
  },
  {
    name: "Linux",
    category: "Infrastructure",
    proof: "Daily driver on Arch Linux with custom shell/system workflows and reproducible dotfiles.",
    projects: ["Dotfiles"],
  },
  {
    name: "Vercel",
    category: "Infrastructure",
    proof: "Frontend deployment, API rewrites/proxying, and preview environment configuration.",
    projects: ["StudyForge", "Capacity Connect"],
  },
];

export const EXPERIENCE_ROLES: ExperienceRole[] = [
  {
    id: "vcet-hack-deputy",
    period: "THIRD YEAR",
    organization: "VCET Hackathon",
    role: "Deputy Head",
    scope: "National-Level Hackathon",
    summary:
      "Led and managed the entire national-level hackathon end to end—coordinating organizing teams, schedules, technical operations, and event execution.",
    tags: ["Leadership", "Operations", "Team Management", "National Hackathon"],
    highlight: true,
  },
  {
    id: "vcet-hack-tech",
    period: "SECOND YEAR",
    organization: "VCET Hackathon",
    role: "Technical Team Member",
    scope: "Design & Live Streaming",
    summary:
      "Oversaw event design assets and managed the live streaming setup and broadcast workflow across the national-level hackathon.",
    tags: ["Live Streaming", "Broadcast Ops", "Technical Design"],
  },
  {
    id: "csi-vcet-tech",
    period: "COMMITTEE",
    organization: "CSI VCET",
    role: "Technical Team Member",
    scope: "College Committee",
    summary:
      "Designed posters, promotional visuals, and event collateral for committee activities using Adobe Photoshop and Canva.",
    tags: ["Photoshop", "Canva", "Visual Design", "CSI VCET"],
  },
];
