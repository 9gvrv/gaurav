import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      description: z.string(),
      stack: z.array(z.string()).min(2).max(3),
      year: z.number().int().min(2000).max(2100),
      status: z.enum(['Live', 'In progress', 'Shipped']),
      thumbnail: image(),
      // Only design-system tokens are allowed. The value is used for the tiny
      // 8px corner squares on the thumbnail frame, nowhere else.
      accent: z.enum(['accent', 'text', 'muted', 'dim']).default('accent'),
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
