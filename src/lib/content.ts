import { getCollection, type CollectionEntry } from 'astro:content';
import { getTechIcon } from '../data/tech';

export type ProjectEntry = CollectionEntry<'projects'>;
export type WritingEntry = CollectionEntry<'writing'>;

let warningsPrinted = false;

function printProjectWarnings(entries: ProjectEntry[]) {
  if (warningsPrinted) return;
  warningsPrinted = true;

  const unresolved = new Set<string>();
  const illustrated: string[] = [];

  for (const { data } of entries) {
    for (const name of data.stack) {
      if (!getTechIcon(name)) unresolved.add(name);
    }
    if (data.illustration) illustrated.push(data.title);
  }

  if (unresolved.size > 0) {
    console.warn(
      `[tech] No icon for: ${[...unresolved].sort().join(', ')}. ` +
        'Add a custom path in src/data/tech.ts or ignore this warning.',
    );
  }

  if (illustrated.length > 0) {
    console.warn(
      `[illustration] Placeholder illustration in use for: ${illustrated.join(', ')}. ` +
        'Replace it with a real screenshot when ready.',
    );
  }
}

export async function getProjects(): Promise<ProjectEntry[]> {
  const entries = await getCollection('projects');
  printProjectWarnings(entries);
  return entries.sort((a, b) => a.data.order - b.data.order);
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
