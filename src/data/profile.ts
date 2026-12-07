import { z } from 'astro/zod';

const shortcutSchema = z
  .object({
    whoami: z.string().length(1),
    projects: z.string().length(1),
    blog: z.string().length(1),
    resume: z.string().length(1),
    contact: z.string().length(1),
  })
  .refine(
    (shortcuts) => new Set(Object.values(shortcuts)).size === Object.keys(shortcuts).length,
    { message: 'Keyboard shortcut keys must be unique' },
  );

const shortcutKeys = {
  whoami: 'w',
  projects: 'p',
  blog: 'b',
  resume: 'r',
  contact: 'c',
} as const;

const navItemSchema = z
  .object({
    key: z.string().length(1),
    label: z.string().min(1),
    href: z.string().min(1),
    external: z.boolean().optional(),
  })
  .refine((item) => item.label.toLowerCase().startsWith(item.key.toLowerCase()), {
    message: 'Nav label must start with its key',
    path: ['label'],
  });

// Profile-level settings and content that are too small for a collection.
const profileSchema = z.object({
  name: z.string().min(1),
  handle: z.string().min(1),
  role: z.string().min(1),
  email: z.string().min(1),
  resume: z.string().min(1),
  portrait: z.string().min(1),
  availability: z.string().min(1),
  bio: z.array(z.string().min(1)).min(1),
  contact: z.object({
    lede: z.string().min(1),
    copy: z.string().min(1),
    subject: z.string().min(1),
  }),
  nav: z.array(navItemSchema).min(1),
  shortcuts: shortcutSchema,
  social: z.object({
    x: z.string().min(1),
    github: z.string().min(1),
    linkedin: z.string().min(1),
    medium: z.string().min(1),
  }),
  flags: z.object({
    showWriting: z.boolean(),
    showGithubActivity: z.boolean(),
  }),
  techIconStyle: z.enum(['hover', 'mono', 'color']),
  githubUsername: z.string().min(1),
  githubChartStyle: z.enum(['mono', 'green']),
});

export const profile = profileSchema.parse({
  name: 'Gaurav Raut',
  handle: 'gvrv',
  role: 'aspiring SDE',
  email: 'gauravraut9124@.com', // TODO: replace with your real email.
  resume: '/resume.pdf', // TODO: replace public/resume.pdf with your real resume.
  portrait: '/profile.jpeg', // TODO: replace the placeholder portrait with a real photo.
  availability: 'Open to work',
  bio: [
    'I build web products end to end: the interface, the API, and the parts that keep them running. I like small systems with clear boundaries, boring infrastructure where it counts, and code someone else can pick up without a map.',
    "Lately that's meant TypeScript, Postgres, and small Go services, but I'll pick up whatever the problem needs. I care about tools that change how a team works, not just how a demo looks.",
    'Outside the editor, I read science fiction, take long walks with a camera, and occasionally break my Linux setup on purpose. That curiosity usually finds its way back into the work.',
  ],
  contact: {
    lede: "I'm open to opportunities, collaborations, open-source contributions, and interesting ideas. If you're working on something thoughtful, I'd like to hear about it.",
    copy: 'The fastest way to reach me is email.',
    subject: 'Hello Gaurav',
  },
  shortcuts: shortcutKeys,
  nav: [
    { key: shortcutKeys.whoami, label: 'whoami', href: '/#whoami' },
    { key: shortcutKeys.projects, label: 'projects', href: '/#projects' },
    { key: shortcutKeys.blog, label: 'blogs', href: '/#blog' },
  ],
  social: {
    x: 'https://x.com/sudogaurav', // TODO: replace.
    github: 'https://github.com/9gvrv', // TODO: verify.
    linkedin: 'https://www.linkedin.com/in/gaurav111', // TODO: replace.
    medium: 'https://medium.com/@gauravraut9124',
  },
  flags: {
    showWriting: false,
    showGithubActivity: true,
  },
  techIconStyle: 'hover',
  githubUsername: '9gvrv',
  githubChartStyle: 'mono',
});
