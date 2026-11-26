import Link from "next/link";
import { ProfileAvatar } from "@/components/profile-avatar";
import { profile } from "@/data/profile";

const techNames = ["TypeScript", "Python", "Go"];
const techPattern = new RegExp(`(${techNames.join("|")})`, "g");

/** Brightens technology names inside the mono stack paragraph. */
function StackParagraph({ text }: { text: string }) {
  return (
    <>
      {text.split(techPattern).map((part, index) =>
        techNames.includes(part) ? (
          <span className="bio-tech" key={index}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function Hero() {
  return (
    <section
      data-section="intro"
      aria-labelledby="intro-title"
      className="hero"
    >
      <div className="hero-identity">
        <ProfileAvatar className="hero-avatar" />
        <div className="hero-identity-text">
          <h1 id="intro-title" className="hero-name">
            {profile.name}
          </h1>
          <p className="hero-role">{profile.role}</p>
        </div>
      </div>
      <div className="hero-bio">
        {profile.bio.map((paragraph, index) =>
          index === 1 ? (
            <p className="bio-stack" key={paragraph}>
              <StackParagraph text={paragraph} />
            </p>
          ) : (
            <p key={paragraph}>{paragraph}</p>
          ),
        )}
      </div>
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
    </section>
  );
}
