import { getCollection, type CollectionEntry } from 'astro:content';
import { profile } from '../data/profile';

export type ProjectEntry = CollectionEntry<'projects'>;
export type WritingEntry = CollectionEntry<'writing'>;

export async function getProjects(): Promise<ProjectEntry[]> {
  const entries = await getCollection('projects');
  return entries.sort((a, b) => a.data.order - b.data.order);
}

export async function getFeaturedProjects(): Promise<ProjectEntry[]> {
  return (await getProjects()).filter((entry) => entry.data.featured);
}

// Build-time warning only: profile stack items should be backed by at least
// one project entry. This never fails the build.
export async function warnOnUnlistedStack(): Promise<void> {
  const used = new Set((await getProjects()).flatMap((entry) => entry.data.stack));
  const missing = profile.stack.filter((item) => !used.has(item));

  if (missing.length > 0) {
    console.warn(`[profile] Stack items not used by any project: ${missing.join(', ')}`);
  }
}

export async function getWritingPosts(): Promise<WritingEntry[]> {
  const entries = await getCollection('writing');
  return entries
    .filter((entry) => !entry.data.draft)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function accentValue(accent: ProjectEntry['data']['accent']): string {
  return `var(--color-${accent})`;
}
