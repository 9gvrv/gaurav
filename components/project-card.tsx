import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, GitHubIcon } from "@/components/icons";
import type { Project } from "@/data/profile";
import { projectImage } from "@/lib/project-images";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <Link
        href={`/projects/${project.slug}`}
        className="project-card-main"
        aria-label={`View details for ${project.cardTitle}`}
      >
        <span className="project-card-media">
          <Image
            src={projectImage(project.slug)}
            alt=""
            width={1200}
            height={630}
            sizes="(max-width: 640px) 100vw, 720px"
          />
        </span>
        <span className="project-card-body">
          <span className="project-card-title">{project.cardTitle}</span>
          <span className="project-card-stack mono">
            {project.primaryStack.join(" | ")}
          </span>
          <span className="project-card-summary">{project.summary}</span>
        </span>
      </Link>

      <div className="project-card-links">
        {project.links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="project-link text-link mono"
            aria-label={`${project.cardTitle}: ${link.label}`}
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
    </article>
  );
}
