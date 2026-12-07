import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projectUrl = z
  .url()
  .refine((url) => !url.toLowerCase().includes('example.com'), {
    message: 'Project URLs must not use example.com placeholders',
  });

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      cardTitle: z.string().optional(),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      description: z.string(),
      stack: z.array(z.string()).min(1).max(12),
      year: z.number().int().min(2000).max(2100),

      thumbnail: image().optional(),
      thumbnailAlt: z.string().min(1).optional(),
      illustration: z.enum(['board', 'pipeline']).optional(),
      github: projectUrl.optional(),
      live: projectUrl.optional(),
      featured: z.boolean().default(false),
      order: z.number().int(),
      role: z.string().optional(),
    }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    readTime: z.number().int().min(1),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, writing };
