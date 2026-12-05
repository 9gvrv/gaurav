import { z } from 'astro/zod';

// Profile-level settings and content that are too small for a collection.
const profileSchema = z.object({
  handle: z.string().min(1),
  githubUsername: z.string().min(1),
  flags: z.object({
    showStackIcons: z.boolean(),
    showGithubActivity: z.boolean(),
  }),
  stackIcons: z.array(z.string().min(1)).max(8),
  githubChartStyle: z.enum(['mono', 'green']),
});

export const profile = profileSchema.parse({
  handle: 'gvrv',
  githubUsername: '9gvrv',
  flags: {
    showStackIcons: false,
    showGithubActivity: true,
  },
  stackIcons: ['typescript', 'astro', 'postgresql', 'python', 'go', 'sqlite', 'docker', 'nixos'],
  githubChartStyle: 'mono',
});
