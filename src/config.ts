import { profile } from './data/profile';

// Site-level metadata. Content lives in src/data/profile.ts.
export const siteConfig = {
  name: profile.name,
  title: `${profile.name} — ${profile.role}`,
  description:
    'I build web products end to end: the interface, the API, and the systems that keep them running.',
} as const;
