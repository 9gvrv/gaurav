import { ProjectCard } from "@/components/project-card";
import { Section } from "@/components/section";
import { profile } from "@/data/profile";

export function Projects() {
  return (
    <Section id="projects" label="projects" collapsible>
      <div className="project-grid">
        {profile.projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </Section>
  );
}
