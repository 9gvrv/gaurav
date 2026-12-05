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

<ProjectLinks
  live="https://example.com"
  repo="https://github.com/you/my-project"
/>

## What I'd do differently

...
```

Put the thumbnail in `src/content/projects/images/` (1200×750 is a good size)
and reference it relative to the MDX file. Astro optimizes it at build time.

- `featured: true` and `order: 1`–`4` place a project in the homepage 2×2 grid.
- `featured: false` keeps an entry in the `/projects` archive as an experiment.
- `accent` must be one of the design tokens. It is only used for the tiny 8px
  corner squares on the thumbnail frame.
- The hero has no stack-chip row. The optional icon experiment is controlled
  by `profile.flags.showStackIcons` in `src/data/profile.ts` and is off by
  default; its curated Simple Icons slugs live in `profile.stackIcons`.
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

## GitHub contribution chart

The homepage chart is fetched at build time from GitHub's GraphQL API using
`user.contributionsCollection.contributionCalendar` for
`profile.githubUsername` in `src/data/profile.ts`. Copy `.env.example` to `.env`
for a local build and add a GitHub personal access token:

```bash
GITHUB_TOKEN=github_pat_...
```

The token is used only by the static build and is never sent to the browser.
The last successful calendar response is written to
`src/data/github-activity.json`; commit that file so future builds have a
fallback. If a request fails, the build uses the cached calendar. If there is
no valid cache, the section is hidden and a warning is printed without failing
the build. Set `profile.flags.showGithubActivity` to `false` to disable it.
`profile.githubChartStyle` selects `mono` (default) or `green`.

### Rebuild daily

Contribution data changes over time. Configure a scheduled GitHub Action to
call your host's deploy hook, then configure `GITHUB_TOKEN` in the host's build
environment. Store the deploy URL as the repository secret
`DEPLOY_HOOK_URL`:

```yaml
name: Refresh portfolio deployment
on:
  schedule:
    - cron: "0 6 * * *"
  workflow_dispatch:
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger deployment
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

The scheduled workflow triggers a new build; it does not commit generated cache
changes. The hosted build must have `GITHUB_TOKEN` configured so it can fetch
fresh data, with the committed JSON serving as fallback.

## Placeholders to replace

- `src/config.ts`: email, social URLs, and resume path; `src/data/profile.ts`: GitHub handle.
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
