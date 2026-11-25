import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const PROJECT_IMAGE_FALLBACK = "/images/project-fallback.svg";

const imageDir = join(process.cwd(), "public", "images", "projects");

/**
 * Look up a locally synced thumbnail by project slug. Called while pages are
 * prerendered, so a new image in assets/coverimage/projects is picked up on
 * the next build without touching this file.
 */
export function projectImage(slug: string): string {
  if (!existsSync(imageDir)) return PROJECT_IMAGE_FALLBACK;

  const image = readdirSync(imageDir)
    .filter((name) => name.startsWith(`${slug}.`))
    .sort()[0];

  return image ? `/images/projects/${image}` : PROJECT_IMAGE_FALLBACK;
}
