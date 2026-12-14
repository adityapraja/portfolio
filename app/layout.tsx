import type { Metadata } from "next";
import { Space_Mono } from "next/font/google";
import { EDUCATION, PROFILE, PROJECTS, SKILLS } from "@/lib/portfolio-data";
import "./globals.css";

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const SITE_URL = "https://adityapraja.in";
const SITE_DESCRIPTION =
  "Aditya Prajapati (adityapraja) — Full-Stack Developer & DevOps engineer building server-authoritative React, Next.js, Node.js, PostgreSQL, and Docker systems. Third Year B.E. IT at VCET, Vasai.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Aditya Prajapati — Full-Stack Developer & DevOps",
    template: "%s — Aditya Prajapati",
  },
  description: SITE_DESCRIPTION,
  applicationName: "adityapraja.in",
  authors: [{ name: PROFILE.name, url: SITE_URL }],
  creator: PROFILE.name,
  publisher: PROFILE.name,
  keywords: [
    "Aditya Prajapati",
    "adityapraja",
    "Aditya Prajapati portfolio",
    "Aditya Prajapati developer",
    "Aditya Prajapati VCET",
    "Full-Stack Developer",
    "DevOps",
    "Next.js",
    "React",
    "Node.js",
    "PostgreSQL",
    "Docker",
    "StudyForge",
    "Capacity Connect",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-144.png", sizes: "144x144", type: "image/png" },
      { url: "/avatar.svg", type: "image/svg+xml", sizes: "any" },
    ],
    shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Aditya Prajapati — Full-Stack Developer & DevOps",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "adityapraja.in",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aditya Prajapati — Full-Stack Developer & DevOps",
    description: SITE_DESCRIPTION,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PROFILE.name,
      alternateName: [PROFILE.handle, "adityapraja07"],
      url: SITE_URL,
      image: `${SITE_URL}/avatar.svg`,
      email: `mailto:${PROFILE.email}`,
      jobTitle: PROFILE.role,
      description: PROFILE.summary,
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: EDUCATION.institution,
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: EDUCATION.institution,
      },
      sameAs: [PROFILE.github, PROFILE.linkedin, PROFILE.leetcode],
      knowsAbout: SKILLS.map((s) => s.name),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Aditya Prajapati — Portfolio",
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    ...PROJECTS.map((project) => ({
      "@type": "SoftwareSourceCode",
      "@id": `${SITE_URL}/projects/${project.id}#project`,
      name: project.name,
      description: `${project.tagline} ${project.problem}`,
      url: `${SITE_URL}/projects/${project.id}`,
      codeRepository: project.repoUrl,
      ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
      programmingLanguage: project.stack,
      author: { "@id": `${SITE_URL}/#person` },
    })),
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0A0A0C] text-white font-sans selection:bg-primary/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
