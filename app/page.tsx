// import { Certifications } from "@/components/certifications"; // hidden for now
import { Contact } from "@/components/contact";
// import { Experience } from "@/components/experience"; // placeholder-only entries
import { GithubActivity } from "@/components/github-activity";
import { Hero } from "@/components/hero";
import { Now } from "@/components/now";
import { OpenSource } from "@/components/open-source";
import { Projects } from "@/components/projects";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { profile } from "@/data/profile";

export default function Home() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: profile.siteUrl,
    email: `mailto:${profile.email}`,
    jobTitle: profile.role,
    description: profile.bio,
    sameAs: profile.socials
      .filter((link) => link.href.startsWith("http"))
      .map((link) => link.href),
    knowsAbout: profile.skills
      .split(", ")
      .map((skill) => skill.trim())
      .filter(Boolean),
  };

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="frame" tabIndex={-1}>
        <Hero />
        <Now />
        {/*<Experience /> — placeholder-only entries; re-enable once real roles exist. */}
        <GithubActivity />
        <Projects />
        {/*<Certifications /> — hidden for now. */}
        {/*<OpenSource />*/}
        <Contact />
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
