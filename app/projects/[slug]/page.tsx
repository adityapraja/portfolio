import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectArchitectureDiagram } from "@/components/widgets/ProjectArchitectureDiagram";
import { PROFILE, PROJECTS } from "@/lib/portfolio-data";

const SITE_URL = "https://adityapraja.in";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.id === slug);
  if (!project) return {};

  const description = `${project.tagline}. ${project.problem} Built by ${PROFILE.name} (${PROFILE.handle}) using ${project.stack.join(", ")}.`;

  return {
    title: `${project.name} — Case Study`,
    description,
    keywords: [
      project.name,
      PROFILE.name,
      PROFILE.handle,
      ...project.stack,
      "case study",
      "architecture",
    ],
    alternates: {
      canonical: `/projects/${project.id}`,
    },
    openGraph: {
      title: `${project.name} — ${PROFILE.name}`,
      description,
      url: `${SITE_URL}/projects/${project.id}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} — ${PROFILE.name}`,
      description,
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.id === slug);
  if (!project) notFound();

  const otherProjects = PROJECTS.filter((p) => p.id !== project.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    description: `${project.tagline} ${project.problem}`,
    url: `${SITE_URL}/projects/${project.id}`,
    codeRepository: project.repoUrl,
    ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
    programmingLanguage: project.stack,
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PROFILE.name,
      url: SITE_URL,
      image: `${SITE_URL}/avatar.svg`,
    },
  };

  return (
    <div className="relative flex min-h-dvh flex-1 flex-col bg-[#0A0A0C] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="sticky top-0 z-30 border-b border-[#27272A] bg-[#0A0A0C]/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#A1A1AA] transition-colors hover:text-primary"
          >
            <span className="text-primary">←</span>
            <span>adityapraja $ cd ~/projects</span>
          </Link>

          <div className="flex items-center gap-2 font-mono text-xs font-semibold">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary px-3 py-1.5 text-[#0A0A0C] transition-colors hover:bg-primary-hover"
              >
                Live Demo ↗
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-[#27272A] px-3 py-1.5 text-white transition-colors hover:border-primary hover:text-primary"
            >
              Source Code ↗
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-8 sm:py-16">
        <article className="space-y-10">
          {/* Title & Metadata */}
          <div className="space-y-4 border-b border-[#27272A] pb-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-semibold">
              <span className="text-primary">{project.code}</span>
              <span className="text-[#52525B]">·</span>
              <span className="text-[#A1A1AA]">{project.role}</span>
              <span className="text-[#52525B]">·</span>
              <span className="text-accent">{project.teamContext}</span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {project.name}
            </h1>

            <p className="max-w-3xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              {project.tagline}
            </p>

            <div className="inline-flex items-center gap-2 border border-[#27272A] bg-white/[0.02] px-3 py-1.5 font-mono text-xs text-[#E4E4E7]">
              <span className="text-primary">✓</span>
              <span>{project.verification}</span>
            </div>
          </div>

          {/* Problem & Trade-off */}
          <section
            aria-label="Engineering Problem and Trade-off"
            className="grid gap-5 md:grid-cols-2"
          >
            <div className="border border-[#27272A] bg-white/[0.015] p-6">
              <h2 className="mb-2.5 font-mono text-xs font-bold tracking-wider text-primary uppercase">
                Problem Solved
              </h2>
              <p className="text-sm leading-relaxed text-[#E4E4E7]">
                {project.problem}
              </p>
            </div>

            <div className="border border-[#27272A] bg-white/[0.015] p-6">
              <h2 className="mb-2.5 font-mono text-xs font-bold tracking-wider text-accent uppercase">
                Architecture &amp; Trade-off
              </h2>
              <p className="text-sm leading-relaxed text-[#E4E4E7]">
                {project.tradeoff}
              </p>
            </div>
          </section>

          {/* Interactive Architecture Diagram */}
          <section aria-label="System Architecture" className="space-y-4">
            <h2 className="font-mono text-xs font-bold tracking-wider text-[#A1A1AA] uppercase">
              System Architecture
            </h2>
            <ProjectArchitectureDiagram
              nodes={project.architecture.nodes}
              edges={project.architecture.edges}
            />
          </section>

          {/* Key Contributions */}
          <section
            aria-label="Engineering Highlights"
            className="space-y-4 border border-[#27272A] bg-white/[0.015] p-6"
          >
            <h2 className="font-mono text-xs font-bold tracking-wider text-[#A1A1AA] uppercase">
              Key Contributions &amp; Verification
            </h2>
            <ul className="space-y-3 text-sm leading-relaxed text-[#E4E4E7]">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-primary">▸</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Stack */}
          <section aria-label="Technologies Used" className="space-y-3">
            <h2 className="font-mono text-xs font-bold tracking-wider text-[#A1A1AA] uppercase">
              Technologies Used
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="border border-[#27272A] bg-[#0A0A0C] px-3 py-1 font-mono text-xs font-semibold text-[#E4E4E7]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>

          {/* Related Projects & Return */}
          <nav
            aria-label="More Projects"
            className="flex flex-col justify-between gap-4 border-t border-[#27272A] pt-8 sm:flex-row sm:items-center"
          >
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <span className="text-[#A1A1AA]">More builds:</span>
              {otherProjects.map((other) => (
                <Link
                  key={other.id}
                  href={`/projects/${other.id}`}
                  className="border border-[#27272A] px-3 py-1.5 text-white transition-colors hover:border-primary hover:text-primary"
                >
                  {other.name} →
                </Link>
              ))}
            </div>

            <Link
              href="/"
              className="font-mono text-xs font-semibold text-[#A1A1AA] transition-colors hover:text-primary"
            >
              Back to {PROFILE.name} portfolio →
            </Link>
          </nav>
        </article>
      </main>
    </div>
  );
}
