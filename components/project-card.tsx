import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, GitHubIcon } from "@/components/icons";
import type { Project } from "@/data/profile";
import { projectImage } from "@/lib/project-images";

export function ProjectCard({ project }: { project: Project }) {
  const detailHref = `/projects/${project.slug}`;

  return (
    <article className="project-card">
      <Link
        href={detailHref}
        className="project-card-main"
        aria-label={`View details for ${project.title}`}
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
        <span className="project-card-info">
          <span className="project-card-title">{project.title}</span>
          <span className="project-card-year mono">{project.year}</span>
        </span>
      </Link>

      <div className="project-card-links">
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
    </article>
  );
}
