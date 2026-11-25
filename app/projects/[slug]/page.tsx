import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLinkIcon, GitHubIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TechChip } from "@/components/tech-icon";
import { profile } from "@/data/profile";
import { projectImage } from "@/lib/project-images";

// Static export requires every detail page to be known at build time.
export const dynamic = "force-static";
export const dynamicParams = false;

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return profile.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = profile.projects.find((item) => item.slug === slug);
  if (!project) return {};

  const title = `${project.title} — ${profile.name}`;
  return {
    title,
    description: project.outcome,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      type: "article",
      url: `/projects/${slug}`,
      title,
      description: project.outcome,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.outcome,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = profile.projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="frame project-page" tabIndex={-1}>
        <p className="project-detail-eyebrow mono">
          <Link href="/" className="text-link">
            Portfolio
          </Link>{" "}
          / Projects
        </p>
        <h1 className="project-detail-title">{project.title}</h1>
        <p className="project-detail-year mono">{project.year}</p>

        <div className="project-detail-media">
          <Image
            src={projectImage(project.slug)}
            alt={`${project.title} preview`}
            width={1200}
            height={630}
            sizes="(max-width: 640px) 100vw, 720px"
          />
        </div>

        <dl className="project-brief">
          <dt>problem</dt>
          <dd>{project.problem}</dd>
          <dt>outcome</dt>
          <dd>{project.outcome}</dd>
        </dl>

        {project.architecture ? (
          <p className="arch-note">
            <span className="arch-label mono">arch</span>
            <span>{project.architecture}</span>
          </p>
        ) : null}

        <ul className="tech-list" aria-label={`${project.title} technologies`}>
          {project.stack.map((technology) => (
            <li key={technology}>
              <TechChip name={technology} />
            </li>
          ))}
        </ul>

        <div className="project-detail-links">
          {project.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="project-link text-link mono"
              aria-label={`${project.title}: ${link.label}`}
            >
              {link.icon === "github" ? (
                <GitHubIcon className="project-link-icon" />
              ) : (
                <ExternalLinkIcon className="project-link-icon" />
              )}
              {link.label}
            </a>
          ))}
        </div>

        <p className="resume-back">
          <Link className="text-link mono" href="/">
            ← Back to portfolio
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
