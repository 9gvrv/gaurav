import Link from "next/link";
import { ProfileAvatar } from "@/components/profile-avatar";
import { profile } from "@/data/profile";

export function Hero() {
  return (
    <section
      data-section="intro"
      aria-labelledby="intro-title"
      className="hero"
    >
      <div className="hero-heading">
        <h1 id="intro-title" className="hero-name">
          {profile.name}
        </h1>
        <ProfileAvatar className="hero-avatar" />
      </div>
      <p className="hero-role">{profile.role}</p>
      <p className="hero-bio">{profile.bio}</p>
      <p className="hero-skills">{profile.skills}</p>
      <div className="hero-status">
        <span className="hero-status-dot" aria-hidden="true" />
        <span>{profile.availability}</span>
        <span className="hero-status-divider" aria-hidden="true">
          /
        </span>
        <Link className="text-link mono" href={profile.resume.pageUrl}>
          View résumé
        </Link>
      </div>
      <div className="hero-meta">
        <span className="mono">{profile.location}</span>
      </div>
    </section>
  );
}
