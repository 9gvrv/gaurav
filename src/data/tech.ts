import {
  siAstro,
  siCloudflare,
  siDocker,
  siFastapi,
  siGooglegemini,
  siGnubash,
  siGo,
  siNextdotjs,
  siNixos,
  siNodedotjs,
  siPostgresql,
  siPython,
  siSqlite,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from 'simple-icons';

export interface ResolvedTech {
  /** Display name from Simple Icons, or the name registered for a custom icon. */
  name: string;
  path: string;
  /** Brand color, or `var(--text)` when the brand color fails 3:1 on --surface. */
  color: string;
  slug: string | null;
}

interface CustomIcon {
  name: string;
  path: string;
  color?: string;
}

const icons: Record<string, SimpleIcon> = {
  astro: siAstro,
  cloudflare: siCloudflare,
  docker: siDocker,
  fastapi: siFastapi,
  googlegemini: siGooglegemini,
  gnubash: siGnubash,
  go: siGo,
  nextdotjs: siNextdotjs,
  nixos: siNixos,
  nodedotjs: siNodedotjs,
  postgresql: siPostgresql,
  python: siPython,
  sqlite: siSqlite,
  tailwindcss: siTailwindcss,
  typescript: siTypescript,
};

// Normalized name -> Simple Icons slug.
const slugs: Record<string, string> = {
  astro: 'astro',
  bash: 'gnubash',
  cloudflare: 'cloudflare',
  docker: 'docker',
  fastapi: 'fastapi',
  gemini: 'googlegemini',
  'gemini models': 'googlegemini',
  go: 'go',
  golang: 'go',
  gnubash: 'gnubash',
  'next.js': 'nextdotjs',
  nextjs: 'nextdotjs',
  nix: 'nixos',
  nixos: 'nixos',
  node: 'nodedotjs',
  'node.js': 'nodedotjs',
  nodejs: 'nodedotjs',
  postgres: 'postgresql',
  postgresql: 'postgresql',
  python: 'python',
  shell: 'gnubash',
  sqlite: 'sqlite',
  tailwind: 'tailwindcss',
  'tailwind css': 'tailwindcss',
  tailwindcss: 'tailwindcss',
  ts: 'typescript',
  typescript: 'typescript',
};

// Normalized name -> inline path for technology Simple Icons does not ship.
const customIcons: Record<string, CustomIcon> = {
  pgvector: {
    name: 'pgvector',
    path: 'M5 4.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm0 6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm0 6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm3-5.25h7.67l-2.59-2.59L14.5 7l5 5-5 5-1.42-1.41 2.59-2.59H8v-1.75Z',
  },
};

const SURFACE_HEX = '111111';

function luminance(hex: string): number {
  const channels = hex
    .replace('#', '')
    .match(/.{2}/g)!
    .map((pair) => Number.parseInt(pair, 16) / 255)
    .map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function brandColorOnSurface(hex: string): string {
  const brand = luminance(hex);
  const surface = luminance(SURFACE_HEX);
  const ratio =
    (Math.max(brand, surface) + 0.05) / (Math.min(brand, surface) + 0.05);

  return ratio >= 3 ? `#${hex.replace('#', '')}` : 'var(--text)';
}

function normalize(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

const cache = new Map<string, ResolvedTech | null>();

export function getTechIcon(name: string): ResolvedTech | null {
  const key = normalize(name);
  if (!key) return null;
  if (cache.has(key)) return cache.get(key)!;

  const custom = customIcons[key];
  if (custom) {
    const resolved: ResolvedTech = {
      name: custom.name,
      path: custom.path,
      color: custom.color ?? 'var(--text)',
      slug: null,
    };
    cache.set(key, resolved);
    return resolved;
  }

  const slug = slugs[key];
  const icon = slug ? icons[slug] : undefined;
  if (!icon) {
    cache.set(key, null);
    return null;
  }

  const resolved: ResolvedTech = {
    name: icon.title,
    path: icon.path,
    color: brandColorOnSurface(icon.hex),
    slug,
  };
  cache.set(key, resolved);
  return resolved;
}
