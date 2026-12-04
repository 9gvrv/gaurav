export interface Project {
  title: string;
  description: string;
  tags: string[];
  status: string;
  year: string;
  href: string;
  image?: string;
}

export const projects: Project[] = [
  {
    title: 'Placeholder Project One',
    description:
      'A short placeholder summary covering the problem, approach, and outcome in two lines or fewer.',
    tags: ['Astro', 'TypeScript', 'Tailwind'],
    status: 'Shipped',
    year: '2026',
    href: '#',
    image: '/placeholder-thumb.svg',
  },
  {
    title: 'Placeholder Project Two',
    description:
      'Second placeholder card using the hatched band variant instead of a thumbnail image.',
    tags: ['Node', 'Postgres'],
    status: 'In progress',
    year: '2026',
    href: '#',
  },
];
