import { z } from 'astro/zod';

// Profile-level content that is too small for a collection.
// TODO: replace the placeholder handle and stack before launch.
const profileSchema = z.object({
  handle: z.string().min(1),
  stack: z.array(z.string().min(1)).min(1).max(8),
});

export const profile = profileSchema.parse({
  handle: 'gvrv',
  stack: ['TypeScript', 'Astro', 'Postgres', 'Python', 'Go', 'SQLite', 'Docker', 'Nix'],
});
