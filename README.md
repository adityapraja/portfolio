# Aditya Prajapati — Portfolio

> *"If it works on my machine, I containerize the machine."*

Personal developer portfolio for **Aditya Prajapati** (`adityapraja`) — Full-Stack Developer & DevOps enthusiast, Third Year B.E. Information Technology student at Vidyavardhini's College of Engineering and Technology (VCET), Vasai.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Motion** around a sharp, zero-radius, Arch Linux–inspired terminal aesthetic.

---

## Features & Sections

- **Hero (`#hero`)** — Interactive 3D orbital tech globe (`TechHalfGlobe`), scramble-reveal `DecryptedText` headline, social/email links, and quick launch for the interactive TUI terminal.
- **Projects (`#projects`)** — Expandable `FolderFloat` project selector + detailed project modal with an Overview tab, interactive node/edge `ProjectArchitectureDiagram`, and falling-icon `TechAsteroidRain` animation covering **StudyForge** and **Capacity Connect**.
- **Skills (`#skills`)** — Infinite `LogoLoop` marquee paired with an interactive curved `SkillGraph` linking Languages, Frameworks, Databases, and Infrastructure to shipped projects.
- **Live Telemetry (`#stats`)** — Real-time GitHub profile/repo stats (via `api.github.com`) and cached LeetCode problem breakdown (via `/api/leetcode`).
- **Education & Experience (`#experience`)** — Fastfetch-style system card (`FastfetchCard`) alongside B.E. IT education details and leadership/technical roles (**VCET Hackathon Deputy Head**, **VCET Hackathon Technical Team**, **CSI VCET**).
- **Contact (`#contact`)** — Interactive contact form backed by `/api/contact` (supports Resend or Web3Forms server-side delivery with automatic clipboard/`mailto:` fallback).
- **Interactive Overlays**
  - **TUI Terminal** (`\``): Real inline terminal prompt supporting `help`, `whoami`, `about`, `education`, `fastfetch`, `skills`, `projects`, `cat studyforge`, `cat capacity-connect`, `experience`, `contact`, `socials`, `copy email`, `theme`, `cd`, `clear`, and `exit`.
  - **Command Palette** (`Ctrl+K` / `Cmd+K` or `/`): Quick section jumping, project inspection, email copy, and live theme switching (`default`, `gruvbox`, `phosphor`, `cyber`).
  - **Keyboard Navigation**: `0`–`5` jump to sections, `j` / `k` step between sections, `g` / `G` jump to top/bottom.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Framework | Next.js `16.5.1` (App Router), React `19.3.1`, TypeScript `5` |
| Styling & Typography | Tailwind CSS `4.3.3`, Space Mono (`next/font/google`) |
| Motion & Icons | `motion`, `react-icons` |
| API Routes | `/api/contact` (Resend / Web3Forms), `/api/leetcode` (GraphQL + fallback) |

---

## Project Structure

```text
├── app/
│   ├── api/
│   │   ├── contact/route.ts      # Server-side contact email handler
│   │   └── leetcode/route.ts     # Cached LeetCode stats proxy
│   ├── globals.css               # Theme variables & keyframes
│   ├── layout.tsx                # Root metadata & Space Mono font setup
│   ├── opengraph-image.tsx       # Dynamic OG image
│   ├── page.tsx                  # Main entry page
│   ├── robots.ts                 # Robots.txt route
│   └── sitemap.ts                # Sitemap route
├── components/
│   ├── layout/                   # Navbar, Footer, PortfolioShell
│   ├── overlays/                 # TerminalModal, CommandPalette
│   ├── sections/                 # SystemHero, Projects, Skills, Stats, Experience, Contact
│   ├── ui/                       # DecryptedText, FolderFloat, LogoLoop, SectionHeader, TechIcons
│   └── widgets/                  # TechHalfGlobe, SkillGraph, TechAsteroidRain, FastfetchCard, etc.
├── docs/
│   ├── deploy.md                 # Vercel & GoDaddy (adityapraja.in) deployment guide
│   └── design.md                 # Visual & layout notes
└── lib/
    ├── portfolio-data.ts         # Profile, education, projects, skills & experience data
    ├── theme-presets.ts          # Runtime theme presets (default, gruvbox, phosphor, cyber)
    ├── smooth-scroll.ts          # Smooth section scrolling helper
    └── clipboard.ts              # Clipboard copy utility
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Scripts

```bash
npm run lint        # Run ESLint
npx tsc --noEmit    # Run TypeScript type check
npm run build       # Create production build
```

---

## Environment Variables (Optional)

By default, submitting the contact form without mail keys copies the message and falls back to `mailto:adityapraja07@gmail.com`. To enable direct server-side delivery via `/api/contact`, add one of the following to `.env.local` (or Vercel Environment Variables):

| Provider | Variables |
|---|---|
| **Resend** | `RESEND_API_KEY` (required), `CONTACT_FROM_EMAIL` (optional) |
| **Web3Forms** | `WEB3FORMS_ACCESS_KEY` (required) |

---

## Deployment

See [docs/deploy.md](docs/deploy.md) for full instructions on deploying to **Vercel** and configuring custom DNS for `adityapraja.in`.

---

## Contact

- **Website**: [adityapraja.in](https://adityapraja.in)
- **GitHub**: [@adityapraja](https://github.com/adityapraja)
- **LinkedIn**: [adityaprajapati13](https://www.linkedin.com/in/adityaprajapati13/)
- **LeetCode**: [adityapraja](https://leetcode.com/u/adityapraja/)
- **Email**: `adityapraja07@gmail.com`
