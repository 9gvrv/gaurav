# Gaurav Raut — Portfolio

A static, single-column portfolio built with Astro, TypeScript, and Tailwind
CSS v4. The visual system lives in [DESIGN.md](./DESIGN.md); it is the source of
truth for color, type, spacing, and components.

## Commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm check
pnpm check:content
```

## Adding a project

Projects are Markdown or MDX entries in `src/content/projects/`. Copy an existing
file or start a new one:

```mdx
---
title: My Project
slug: my-project
description: One sentence that explains what it is and why it exists.
stack:
  - TypeScript
  - Postgres
year: 2026
github: "https://github.com/you/my-project"
live: "https://my-project.dev" # optional
thumbnail: ./images/my-project.jpg
featured: true
order: 1
role: Design and build
---

## Problem

...

## Key decisions and trade-offs

- ...

## Architecture

<ArchitectureFlow nodes={["Client", "API", "Postgres"]} />

...

## Stack

- ...

## What I'd do differently

...
```

Put a thumbnail in `src/content/projects/images/` (1200×750 is a good size)
and reference it relative to the MDX file. Astro converts it to WebP and emits a
responsive `srcset`.

- Every valid Markdown or MDX entry is included in `/projects` automatically.
  Each project needs `title`, `slug`, `description`, a non-empty `stack`, `year`,
  and `order` in its frontmatter.
- The homepage shows up to four projects with `featured: true`, ordered by
  ascending `order`. `featured` defaults to `false`; set it to `true` to include
  a project among the homepage cards. Unfeatured projects still appear in the
  archive.
- The homepage's “View all projects” link always points to `/projects`.
- `github` and `live` are optional URLs; omit either when it is unavailable.
  Links containing `example.com` are never rendered and fail
  `pnpm check:content` and the build.
- `pnpm check:content` also fails on a visible `TODO` in project or writing
  content. MDX comments are ignored so authoring notes can stay in place.
- `ArchitectureFlow` renders its nodes as a mono line joined by " → ". It is
  available in every project body without an import.
- Add the real screenshot, live URL, and repository URL before publishing. The
  sample entries are placeholders.

## Enabling writing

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

The homepage Blog section and header link are controlled by
`profile.flags.showWriting` in `src/data/profile.ts`. When disabled, the section
shows “Coming soon.” and the link is dimmed; when enabled, the section shows the
latest three non-draft posts. The `/writing` and `/writing/[slug]` routes are
built regardless of the flag.

The three sample posts are placeholders. Replace them or delete them before
launch.

## Profile and copy

`src/data/profile.ts` is the single source for the name, role, email, resume,
portrait, availability, bio, contact lede, social links, and feature flags. The
homepage renders `bio[0]`; the remaining paragraphs are kept for a future
`/about` page.

## GitHub contribution chart

The homepage chart is fetched at build time from the public, unauthenticated
Jogruber contributions API (`github-contributions-api.jogruber.de`) for
`profile.githubUsername` in `src/data/profile.ts`. No GitHub token or `.env`
configuration is required. This is a third-party API, not an official GitHub
endpoint.

The last successful calendar response is written to
`src/data/github-activity.json`; commit that file so future builds have a
fallback. If a request fails, the build uses the cached calendar. If there is
no valid cache, the section is hidden and a warning is printed without failing
the build. Set `profile.flags.showGithubActivity` to `false` to disable it.
`profile.githubChartStyle` selects `mono` (default) or `green`.

### Rebuild daily

Contribution data changes over time. Configure a scheduled GitHub Action to
call your host's deploy hook. Store the deploy URL as the repository secret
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
changes. The build fetches fresh contribution data without credentials, with the
committed JSON serving as fallback.

## Placeholders to replace

- `src/data/profile.ts`: email, resume, portrait, social URLs, and GitHub handle.
- `src/content/projects/images/*.jpg`: replace with real screenshots.
- `src/content/projects/*.{md,mdx}`: project write-ups and links.
- `src/content/writing/*.mdx`: sample posts.
- `public/resume.pdf`: replace with the real resume.
- `astro.config.mjs`: production `site` URL.
- `public/robots.txt`: sitemap URL after the domain is set.

## Quality notes

- Fonts are self-hosted through `@fontsource-variable/geist` and
  `@fontsource-variable/geist-mono`.
- Images use `astro:assets` with explicit dimensions and responsive `srcset`.
- Client JavaScript is limited to small inline handlers for email copying, the sticky header, active sections, and keyboard navigation.
- Layout checked at 375, 768, 1440, and 1920px.
- Visual QA screenshots are local-only in `screenshots/` and ignored by Git.
