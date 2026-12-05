# Gaurav Raut — Portfolio

A static portfolio built with Astro, TypeScript, and Tailwind CSS v4. The visual
system lives in [DESIGN.md](./DESIGN.md); it is the source of truth for color,
type, spacing, and components.

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm check
```

## Adding a project

Projects are MDX entries in `src/content/projects/`. Copy an existing file or
start a new one:

```mdx
---
title: My Project
slug: my-project
description: One sentence that explains what it is and why it exists.
stack:
  - TypeScript
  - Postgres
status: Live # Live | In progress | Shipped
year: 2026
thumbnail: ./images/my-project.jpg
accent: accent # accent | text | muted | dim
featured: true
order: 1
role: Design and build
---

## Problem

...

## Key decisions and trade-offs

- ...

## Architecture

<DiagramSlot label="My Project architecture" />

...

## Stack

- ...

## Links

<ProjectLinks live="https://example.com" repo="https://github.com/you/my-project" />

## What I'd do differently

...
```

Put the thumbnail in `src/content/projects/images/` (1200×750 is a good size)
and reference it relative to the MDX file. Astro optimizes it at build time.

- `featured: true` and `order: 1`–`4` place a project in the homepage 2×2 grid.
- `featured: false` keeps an entry in the `/projects` archive as an experiment.
- `accent` must be one of the design tokens. It is only used for the tiny 8px
  corner squares on the thumbnail frame.
- The hero `STACK` row comes from `src/data/profile.ts` (`profile.stack`, max
  8 items). The build warns if an item does not appear in any project's
  `stack` frontmatter.
- The detail template provides `DiagramSlot` and `ProjectLinks` to the MDX body,
  so no imports are needed in the entry itself.
- Add the real screenshot, diagram, live URL, and repository URL before
  publishing. The sample entries are placeholders.

## Enabling Writing

Writing entries live in `src/content/writing/`:

```mdx
---
title: A post title
description: One sentence summary.
date: 2026-11-12
readTime: 4
draft: false
---

...
```

The homepage Writing section is off by default. Set one flag in
`src/config.ts`:

```ts
writing: {
  enabled: true,
},
```

When the flag is on and at least one non-draft post exists, the homepage shows
the latest three posts as text rows, and the header/footer gain a Writing link.
The `/writing` and `/writing/[slug]` routes exist regardless of the flag.

The three sample posts are placeholders. Replace them or delete them before
launch.

## Configuring the GitHub contribution strip

The strip is fetched at build time from the GitHub GraphQL API. Create a local
`.env` file (it is gitignored) from `.env.example`:

```bash
GITHUB_TOKEN=github_pat_...
```

Use a fine-grained token with read access to your public profile. The token is
only read during the static build and is never sent to the browser.

- If the token is missing or the request fails, the strip is omitted and the
  build still succeeds.
- Set `github.enabled` to `false` in `src/config.ts` to disable the strip
  entirely.
- Update `github.username` and the social URLs in `src/config.ts`.

Contribution data goes stale after a build, so rebuild on a daily schedule. A
GitHub Actions cron job is enough:

```yaml
on:
  schedule:
    - cron: '0 6 * * *'
```

Map a personal access token secret to the build environment as `GITHUB_TOKEN`.
The automatic Actions `GITHUB_TOKEN` is repository-scoped and is not a
replacement for a user token here. A deploy hook on Vercel, Netlify, or a
similar host works too.

## Placeholders to replace

- `src/config.ts`: email, social URLs, GitHub handle, and resume path.
- `src/components/Hero.astro`: tagline and the three intro paragraphs.
- `src/assets/portrait-placeholder.jpg`: replace with a real portrait.
- `src/content/projects/images/*.jpg`: replace with real screenshots.
- `src/content/projects/*.mdx`: project write-ups, diagram slots, and links.
- `src/content/writing/*.mdx`: sample posts.
- `public/resume.pdf`: replace with the real resume.
- `astro.config.mjs`: production `site` URL.
- `public/robots.txt`: sitemap URL after the domain is set.

## Quality notes

- Images use `astro:assets` with explicit dimensions and responsive `srcset`.
- Layout checked at 375, 768, 1024, and 1440px.
- Lighthouse: 100 performance, accessibility, best practices, and SEO on the
  homepage for both desktop and mobile in the current build.
- Client JavaScript is limited to the small inline copy-email handler.
