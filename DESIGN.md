# Design System

Source of truth for the portfolio UI. Read this before any UI work. These rules
override generic defaults and skill suggestions.

**Scope:** page shell, homepage, project archive, project detail, writing
routes, and 404. All copy is placeholder and marked with TODOs.

## Direction

Quiet, fast, text-first. One narrow column on a neutral near-black page with
sharp, square edges everywhere. No decorative background, frames, grid,
hairlines, labels, or artwork beyond the project thumbnails and fallback
illustrations defined below.

Hierarchy comes from size, weight, and gray level. Dark only. No theme toggle,
no search, no color outside the status green and the brand colors of tech icons.

Do not add gradients, glassmorphism, shadows, glows, texture, or motion beyond
color transitions and smooth anchor scrolling.

## Stack

- Astro, TypeScript, static output
- Client JS limited to: the email copy button, the sticky-header sentinel, the
  active-section observer, and the keyboard shortcuts. All small, inline, no
  libraries.
- Tailwind CSS v4 via the `@tailwindcss/vite` plugin; tokens in `@theme`
- `@fontsource-variable` packages, self-hosted
- `@astrojs/sitemap`, meta and OG tags in `BaseLayout`

## Tokens

| Token             | Value                    | Use                                |
| ----------------- | ------------------------ | ---------------------------------- |
| `--bg`            | `#0a0a0a`                | Page, sticky header                |
| `--surface`       | `#111111`                | Project card hover                 |
| `--surface-hover` | `#151515`                | Button hover backgrounds           |
| `--line`          | `rgba(255,255,255,0.08)` | Borders, rules                     |
| `--line-card`     | `rgba(255,255,255,0.10)` | Project card borders at rest       |
| `--line-hover`    | `rgba(255,255,255,0.16)` | Border hover                       |
| `--text`          | `#ededed`                | Primary text                       |
| `--muted`         | `#a1a1a1`                | Secondary text                     |
| `--dim`           | `#8a8a8a`                | Small meta, chart labels (5.4:1+)  |
| `--green`         | `#22c55e`                | Status dot, optional chart variant |
| `--radius`        | `0`                      | Every border radius except the dot |

Neutral grays only, with no blue tint. Keep `color-scheme: dark`. `--muted` and
`--dim` must stay at or above AA contrast on `--bg` and `--surface`.

The status tag uses `#86efac` text on `rgba(34,197,94,0.10)` with a 6px
`--green` dot, the only round element. Tech icons may use brand colors under the
rules in **Tech icons**.

## Typography

Geist Sans (variable) for everything, with weights 400, 500, and 600. Geist
Mono (variable) only for small meta: years, illustration labels, chart month
labels, and the `+N` overflow. Self-host with `@fontsource-variable/geist` and
`@fontsource-variable/geist-mono`.

- Name: 24px / 1.2, weight 600, letter-spacing -0.01em
- Section headings: 18px / 1.3, weight 600
- Body and bio: 15px / 1.65, weight 400
- Muted meta: 14px
- Small meta: 12px mono
- Project card title: 15px / 1.4, weight 500
- Project card description: 14px / 1.5
- Tech icon row: 16px icons, `+N` at 11px mono

No serif. No uppercase labels. No tracked-out eyebrows. No italic headings.

## Layout

Single centered column:

- `max-width: 640px`
- Horizontal padding: 24px, 20px below 560px
- Sections are 56px apart
- 80px bottom padding
- No border or background around the column
- Left-aligned text throughout
- `html { scroll-padding-top: 72px }` and `scroll-margin-top: 72px` on every
  section
- Smooth scrolling only under `prefers-reduced-motion: no-preference`
- Programmatic section targets (`[tabindex="-1"]`) receive focus, but never show an
  outline; keep the normal visible focus ring on every interactive element.

## Home section order and anchors

In order, each `<section>` with an id and `tabindex="-1"`:

1. `#whoami`: the intro block
2. `#projects`
3. `#github`
4. `#blog`
5. `#contact`
6. Footer

## Header

56px tall, `position: sticky; top: 0; z-index: 20`, background `--bg`.
A 1px `--line` bottom border appears only after the page scrolls, driven by an
IntersectionObserver on a 1px sentinel at the top of the document. Never a
scroll listener.

- The left side is empty
- The nav is right-aligned, 14px, 24px column gap, no wrapping on desktop
- Below 560px the nav may wrap, always right-aligned
- Nav data lives in `profile.nav` and is validated by zod; every label starts
  with its key. The nav contains only `[w]hoami`, `[p]rojects`, and `[b]logs.
- Each item is a real `<a>` that renders the first letter in brackets, e.g.
  `[w]hoami`. The brackets are `--dim`, the key letter `--text`, the rest
  `--muted`; hover and focus make everything `--text`
- Brackets show only under `(hover: hover) and (pointer: fine)`; touch devices
  show the plain label
- Each link has `aria-keyshortcuts={key}` and an `aria-label` equal to the plain
  label; the bracket characters are `aria-hidden`
- When `flags.showWriting` is false, the "blogs" link uses `--dim` and
  `title="Coming soon"`
- Active section: an IntersectionObserver with root margin
  `-40% 0px -55% 0px` sets `aria-current="location"` on the matching link and
  turns the rest of that label `--text`. Home page only.

## Keyboard shortcuts

One small inline script, no libraries. The single shortcut-key map lives in
`profile.shortcuts`, validated by zod and separate from `profile.nav`. Nav keys
are derived from this map. It maps `w`, `p`, and `b` to the nav items, `r` to the
resume link, and the unadvertised `c` to `#contact`.

On keydown, ignore when:

- Ctrl, Meta, or Alt is pressed
- `e.repeat` or `e.isComposing`
- The target is an `input`, `textarea`, `select`, `contenteditable`, or
  `role="textbox"`

Match `e.key` case-insensitively against `profile.shortcuts`.

- Home page, in-page target: `preventDefault`, scroll to the section (`w` scrolls
  to the very top), `history.replaceState` the URL, then focus the section
  (`tabindex="-1"`, `focus({ preventScroll: true })`).
- Other pages: navigate to the target's root href (`/#projects`, `/#contact`, etc.).
- Resume key: click the real resume link, which opens in a new tab.

## Intro block (`#whoami`)

A row containing a 64px avatar from `profile.portrait` (square, `--radius`)
with a 16px gap, then a column:

- Name, followed inline by the "Open to work" tag from `profile.availability`.
  - 12px / weight 500, padding 2px 8px, rectangular (`--radius`)
  - 6px round `--green` dot, `#86efac` text, `rgba(34,197,94,0.10)` background
  - Static, no pulse
- Subline, 14px: `{role} · [r]esume`. The resume link points to
  `profile.resume`, opens in a new tab with `rel="noopener noreferrer"`, and has
  `aria-label="Resume (opens in a new tab)"` and `aria-keyshortcuts="r"`.
  Brackets are `--dim`, `r` is `--text`, and `esume` is `--muted`; hover/focus
  makes the whole link `--text`. Brackets show only for fine hover pointers; on
  touch devices show the plain word “Resume”.
- The intro has no email address or copy button.

Below the row, 20px gap: `profile.bio[0]` at 15px / 1.65 in `--text`. Keep the
remaining bio paragraphs in the data for a future `/about` page.

16px below the bio: X, GitHub, and LinkedIn icons only, in the order defined by
`profile.social`. Each glyph is 14px inside a 20×20px hit area, with 16px gap,
`--muted` at rest, and `--text` on hover. Each link has an `aria-label` and opens
a new tab.

The portrait is pixel art, so render it with `image-rendering: pixelated`.

## Projects section (`#projects`)

Heading "Projects". 2-column grid, 12px gap, 1 column below 560px.

The homepage shows exactly the first four projects by ascending `order`:
Uptime Monitor, RAGNest, Plana, and Relay. Uptime Monitor and RAGNest use
screenshots; Plana and Relay use illustrations. Do not filter by `featured` or
draft status.

Their exact stack order and descriptions are:

- `uptime-monitor`: TypeScript, PostgreSQL, Next.js, Cloudflare — “Track uptime,
  latency, and failures for your URLs from one dashboard.”
- `ragnest`: Python, FastAPI, PostgreSQL, pgvector, Gemini — “A multi-tenant RAG
  application that answers questions grounded in your own documents.”
- `plana`: TypeScript, Next.js, PostgreSQL — “Plan projects with boards, lists,
  and drag-and-drop workflows.”
- `relay`: Python — “A minimal workflow execution engine, like Zapier but small.”

Below the grid, a right-aligned text link "View all projects" points to
`/projects`. It appears only when the collection has more than the 4 homepage
projects. Style it at 14px in `--muted`, with a 1px underline at 40% opacity and
3px offset; hover uses `--text` and a full-opacity underline. Give it 6px vertical
padding and keep its normal focus ring. No border, background, or arrow.
`pnpm check:content` fails with a clear error if there are no project entries, so
an empty homepage cannot build.

### ProjectCard

- `<article>` with a 1px `--line-card` border, transparent (`--bg`) background,
  no radius, and 6px padding
- Hover and focus-within: `--line-hover` border and `--surface` background over
  150ms. No movement.
- Thumbnail frame: 16/10 aspect ratio, no radius, overflow hidden, 1px inner
  border `rgba(255,255,255,0.06)`, `object-fit: cover`, `object-position: top`
- Thumbnail source order: `thumbnail` if present, else the `illustration`
  component, else the generic hatched fallback
- Text area: padding `10px 8px 8px`, target height 115–120px
  - Row 1: `cardTitle` (falling back to `title`) at 15px / weight 500 on the left;
    GitHub and Live icon links
    on the right
  - Row 2: description at 14px / 1.5 in `--muted`, clamped to 2 lines, 4px
    below row 1
  - Row 3, 10px above: tech icons on the left, year at 12px mono `--dim` on
    the right
- Icon links: GitHub mark (Simple Icons) and arrow-up-right (1.5px stroke),
  16px, `currentColor`, centered 28×28px hit area. Render through the shared
  `Icon` component.
  - `--muted` by default, `--text` on hover with a
    `rgba(255,255,255,0.06)` background
  - `aria-label` is `{cardTitle} on GitHub` or
    `{cardTitle} live preview (opens in a new tab)`, with a matching `title`
  - `target="_blank"` and `rel="noopener noreferrer"`
  - Render only the icons whose URL exists
- Stretched link, never nested anchors:
  - The title `<a>` to `/projects/[slug]/` carries an `::after` covering the
    whole card
  - Icon links sit above the overlay with `position: relative; z-index: 1`
  - Tab order: title, GitHub, Live
- Never render a link whose href contains `example.com`

## Icons

All inline icons (social, card GitHub/Live, tech, and copy/check) render through
`src/components/Icon.astro`. At build time, `svg-path-bbox` measures each path;
stroke width is included in the painted bounds. The component sets a tight square
`viewBox` centered on its real bounds, with the side equal to the larger bound
dimension. An optional `optical` multiplier scales
a glyph around its center; it defaults to 1. No client JS is added for icons.

- Social glyphs are 14px inside 20×20px hit areas
- Card action and tech glyphs are 16px
- Copy/check glyphs keep their existing 14px size
- Keep the surrounding hit areas and all interactive focus rings intact

## Tech icons

`src/data/tech.ts` is a build-time registry, no client JS:

- Normalizes names case-insensitively, with aliases (`Postgres` /
  `PostgreSQL`, `Next.js` / `Nextjs`, `Gemini models` / `Gemini`)
- Maps names to a Simple Icons slug, with an optional `custom` inline SVG path
  for anything Simple Icons lacks. Required icons include TypeScript,
  PostgreSQL, Next.js, Cloudflare, Python, FastAPI, and Google Gemini.
- `pgvector` uses a custom 16px vector-arrow glyph with a few dots, `currentColor`,
  no brand color, and the accessible name `pgvector`.
- Registry entries may include an optional `optical` multiplier; it defaults to
  1 and is tuned by eye for glyphs that appear heavier or lighter
- Cards show the first 6 entries of `stack` that resolve, then `+N` at 11px
  mono `--dim` when more resolve
- Unresolved names are skipped on cards; the build prints a warning listing
  them so a custom icon can be added
- Icons are 16px with a 12px gap in a `<ul aria-label="Tech stack">`. Each icon
  has `role="img"`, an `aria-label` with the technology name, and a `<title>`
  tooltip
- `profile.techIconStyle`:
  - `hover` (default): `--dim` at rest, official brand color when the card is
    hovered or focused within
  - `mono`: always `--muted`
  - `color`: always the brand color
  - If a brand color has under 3:1 contrast against `--surface`, use `--text`
    instead

On `/projects/[slug]`, the full `stack` renders as icon + name pairs in sharp
1px-bordered chips, 8px gap, 14px sans. Unresolved names are text-only chips.

## Fallback illustrations

`illustration` is `"board" | "pipeline"` in the schema. Inline Astro SVG
components, `viewBox 0 0 640 400`, same 16:10 frame as a real thumbnail,
background `#0d0d0d`:

- Abstract line diagrams, never mock UIs
- 1px strokes, `vector-effect: non-scaling-stroke`, white at 14–50% opacity
- Square corners, fills at most 3% white, no color
- At most 8 tiny mono labels at 10px

`board` (Plana): three columns labeled todo / doing / done, each with 2–3 card
rectangles built from short bars. One card lifts out of todo toward doing,
offset slightly with a brighter outline.

`pipeline` (Relay): square nodes joined by 1px lines with small arrowheads:
trigger → fetch → transform → action → done. Beneath the final node, a small
three-row run log (`ok`, `ok`, `retry`) connects to `done`.

No "PLACEHOLDER" or "TODO · SCREENSHOT" labels anywhere. `thumbnailAlt`
describes the illustration. The build prints a warning naming projects still
using an illustration.

The generic fallback (no thumbnail, no illustration) is a hatched band with the
project title in mono.

## GitHub activity (`#github`)

Controlled by `profile.flags.showGithubActivity`.

- Heading "GitHub", with a muted 13px "N contributions in the last year"
  right-aligned on the same row
- Inline SVG chart, 53 weeks × 7 days, square cells, 2px gaps, `viewBox` scaled
  to the column width
- Monochrome by default: white at 4%, 14%, 28%, 48%, and 80%
- `green` variant via `profile.githubChartStyle`
- Month labels 11px mono `--dim`
- Tiny "Less … More" legend right-aligned below the chart
- Below 560px show only the last 26 weeks
- Keep the build-time fetch, JSON cache, and graceful fallback
- Every cell has an SVG `<title>`; the SVG has `role="img"` and an
  `aria-label` with the total
- No client JS

## Blog section (`#blog`)

Heading "Blog". When `flags.showWriting` is false, show a muted
"Coming soon." line. When true, show the latest 3 posts as text rows: title,
date, and read time, separated by 1px `--line` rules.

## Contact section (`#contact`)

Heading "Contact", then `profile.contact.lede` in `--text`, then
`profile.contact.copy` in `--muted`. Below them, one row contains a sharp
bordered "Email me" button (36px tall) as a `mailto` link with
`profile.contact.subject`, followed by the selectable email address in 14px
`--muted` and an icon-only copy button.

On copy, swap the icon to a check for 1.5s and announce "Copied" through an
`aria-live` region. Use tiny inline JS with a fallback for browsers without the
Clipboard API.

## Footer

No border, 64px above. Only `© 2026 Gaurav Raut` at 13px `--dim`.

## Other pages

### `/projects`

The same 2-column ProjectCard grid as the homepage, showing every project,
under a "Projects" heading (1 column below 560px).

### `/projects/[slug]`

- "← Projects" back link
- Title at 28px / weight 600
- Meta row: year in mono
- Full stack as icon + name chips (see Tech icons)
- Small bordered buttons with an icon and label for GitHub and Live
  (32px tall, square)
- Sections rendered from the MDX body: Problem, Key decisions and
  trade-offs, Architecture, and What I'd do differently. Headings are
  16px / weight 600; body is 15px / 1.7.
- Architecture nodes render as a mono line joined by " → "
- Prev/next project as two text links at the bottom

### `/404`

Same column and type system. Short message and two text links.

### Writing

The `/writing` routes stay built but the homepage Blog section and the header
Blog entry are behind `profile.flags.showWriting`. The nav item still scrolls to
`#blog`, where the "Coming soon." line lives.

## Motion and quality

- Only 150ms color, border, and background transitions
- Smooth anchor scrolling only when `prefers-reduced-motion` is not set
- Respect `prefers-reduced-motion` for all transitions
- Muted text at least AA contrast
- Semantic HTML, square focus outlines on interactive elements, keyboard accessible
- `[tabindex="-1"]:focus` and `[tabindex="-1"]:focus-visible` have no outline;
  never add a section `:target` highlight. Selection styling applies only to
  selected text.
- No horizontal overflow at 320px
- Lighthouse 95+ on all four categories
- `pnpm check:content` fails the build on a visible "TODO" or any `example.com`
  URL in project content
- Responsive checks at 375px, 768px, 1440px, and 1920px

## File map

```
src/
  config.ts                  Site metadata derived from the profile
  data/profile.ts            Name, role, contact, bio, portrait, socials, nav, shortcuts, flags
  data/tech.ts               Tech name → icon registry and brand-color contrast
  data/github-activity.json  Cached GitHub contribution calendar
  content.config.ts          Project and writing collection schemas
  lib/content.ts             Collection sorting, date helpers, build warnings
  lib/github-activity.ts     Build-time GitHub fetch and cache fallback
  layouts/BaseLayout.astro   Document shell, fonts, meta
  components/Container.astro
  components/Section.astro
  components/Header.astro
  components/Intro.astro
  components/Footer.astro
  components/SocialLinks.astro
  components/Icon.astro
  components/Button.astro
  components/ProjectCard.astro
  components/GitHubActivity.astro
  components/GitHubChart.astro
  components/WritingSection.astro
  components/WritingRow.astro
  components/Contact.astro
  components/ArchitectureFlow.astro
  components/illustrations/BoardIllustration.astro
  components/illustrations/PipelineIllustration.astro
  components/illustrations/FallbackArt.astro
  content/projects/*.{md,mdx}
  content/writing/*.mdx
  pages/index.astro
  pages/projects/index.astro
  pages/projects/[slug].astro
  pages/writing/index.astro
  pages/writing/[slug].astro
  pages/404.astro
  styles/global.css
```
