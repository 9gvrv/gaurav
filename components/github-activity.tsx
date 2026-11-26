import { GithubCalendar } from "@/components/github-calendar";
import { profile } from "@/data/profile";

/**
 * Extracts the GitHub account name from the profile's GitHub social link so
 * the graph always reference the same account.
 */
function githubUsername(href: string): string | null {
  try {
    const segments = new URL(href).pathname.split("/").filter(Boolean);
    return segments.pop() ?? null;
  } catch {
    return null;
  }
}

export function GithubActivity() {
  const githubUrl =
    profile.socials.find((link) => link.icon === "github")?.href ??
    "https://github.com";
  const username = githubUsername(githubUrl);

  return (
    <section
      id="github-activity"
      data-section="github-activity"
      aria-label="GitHub activity"
      className="section-shell"
    >
      {username && (
        <div className="github-calendar">
          <GithubCalendar username={username} />
        </div>
      )}
    </section>
  );
}
