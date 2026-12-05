# Design System

Source of truth for the portfolio UI. Read this before any UI work. Its rules
override generic defaults and skill suggestions.

**Scope:** design system, page shell, homepage, project and writing routes. All
copy is placeholder and marked with TODOs.

## Direction

Minimal, boxy, "blueprint / ruled paper", inspired by zed.dev. Dark only: no
theme toggle, `color-scheme: dark`. Calm, precise, developer-flavored.

Avoid gradients (other than the background grid), glassmorphism, purple/blue
"AI" accents, emoji icons, drop shadows, and generic template looks.

## Stack

- Astro (latest), TypeScript, static output, zero client JS unless needed
- Tailwind CSS v4 via the `@tailwindcss/vite` plugin; tokens in `@theme`
- Self-host fonts with `@fontsource` (no Google Fonts CDN)
- `@astrojs/sitemap`, proper `<title>` / meta / OG tags in `BaseLayout`

## Color tokens

| Token          | Value                     | Use                                      |
| -------------- | ------------------------- | ---------------------------------------- |
| `--bg`         | `#08090b`                 | Page and gutters                         |
| `--surface`    | `#0c0e11`                 | Container and cards                      |
| `--line`       | `rgba(255,255,255,0.07)`  | Hairlines, borders, dividers             |
| `--line-hover` | `rgba(255,255,255,0.16)`  | Border hover                             |
| `--text`       | `#e8eaed`                 | Primary text                             |
| `--muted`      | `#8a9099`                 | Secondary text                           |
| `--dim`        | `#565c66`                 | Decorative marks and meta only           |
| `--accent`     | `#86c79b`                 | See the color rule below                 |

Color is allowed ONLY for: the "Open to work" status dot, link hover states,
and per-project accent squares on project thumbnails. The portrait frame uses
neutral corner squares, not green. Everything else is monochrome.

## Typography

All weights are 400. No bold anywhere.

- **Serif** (IBM Plex Serif): name, headings, card titles. Hero/closing
  headings can use italic.
- **Mono** (IBM Plex Mono): labels, metadata, tags, dates, short descriptions.
- **Sans** (IBM Plex Sans): nav, buttons, and long-form paragraphs.

Sizes:

- Hero heading: ~36px (clamp, never below 32px)
- Hero tagline: 15px mono, `--muted`, one line on desktop
- Section title: ~28px
- Card title: 16–17px
- Short description: 15px mono
- Meta: 12–13px mono
- Body paragraphs: 16px sans at line-height 1.7

Hierarchy comes from family and gray level, never font-weight.

## Container and layout

- One CSS variable, `--container: 1000px`, is the outer max-width including
  padding. At desktop padding is 40px, so the content column is ~920px.
- Centered container with horizontal padding 40px desktop / 20px mobile.
- Container has 1px dashed vertical hairlines on both sides (low opacity) and
  a `--surface` background. Gutters outside use `--bg`.
- Sections use ~64px vertical padding.
- Section header pattern: serif title + muted mono description, then an inset
  hairline.
- Sub-section label pattern: small icon + UPPERCASE mono label on the left,
  a small bordered button on the right.

## Hairlines

- **Boundary hairlines** are full-bleed to the container edges and carry 5px
  square end markers. They mark the header bottom, every section boundary,
  and the footer top.
- **Inset hairlines** stay inside the content column. Use them only for
  dividers inside a section, such as under a section title, a SubLabel, card
  internals, or pagination.
- Boundary markers are hidden below 1024px, where the container fills the
  viewport and would overflow.

## Background pattern

- Outside the container: a very faint grid (48px cells, ~2.3% white lines),
  masked so it fades out downward.
- Outer frame: two vertical hairlines ~48px in from the viewport edges
  (hidden below 1100px, where the gutters get narrower than the inset).
- 5px square markers where container edges meet boundary hairlines.
- Subtle only. If the pattern is noticeable at first glance, reduce the
  opacity.

## Components

### BaseLayout

Owns the document shell: fonts, global styles, meta/OG/Twitter tags, canonical
URL, favicon, fixed background grid, outer frame, skip link, and the content
layer above the pattern.

### Container

Centered `--container` column (1000px including padding), `--surface`
background, dashed side hairlines, and the shared horizontal padding token
(`--container-pad`).

### Section

Full-width boundary hairline, 64px vertical padding, optional serif title and
mono description. Renders 5px square markers on the left and right container
edges wherever a boundary hairline meets them.

### Header

`gvrv` monogram in mono on the left; Projects and Contact text links on the
right. No Resume button here. Full-bleed bottom hairline with square end
markers.

### Footer

Full-bleed top hairline with square end markers. Monospace meta line:
copyright and small nav links. Below it, a full-bleed ~160px blueprint SVG
strip at ~6% opacity that runs past the container into the gutters.

### Hero

Two-column layout: copy and actions on the left, portrait in a `Frame` on the
right. Serif name, one-line 15px mono tagline in `--muted`, then three intro
paragraphs (first `--text`, next two `--muted`) totaling ~90–110 words. The
portrait is 240–260px wide and matches the paragraph block height with
`object-fit: cover`. Below 900px the portrait moves under the stack and
actions and becomes a 16:9 band.

Below the paragraphs, a `STACK` row: small uppercase mono label in `--dim`,
then 1px-bordered chips (mono 12px, `--muted`, 24px tall, square corners, 8px
horizontal padding). One row on desktop, wrapping on mobile. No logos, icons,
or skills grid.

The actions row sits below the stack: a 32px "Open to work" chip, a 32px
Resume button, and 18px social icons, all vertically centered. The status dot
is the only solid accent mark in the hero. Portrait corner squares are
neutral `rgba(255,255,255,0.35)`.

### SocialLinks

Bare inline SVG icons for LinkedIn, GitHub, and X. Mono label or icon-only
variant. No filled buttons, no repeated links in Contact.

### ProjectCard / ProjectRow

`ProjectCard` is the homepage 2×2 grid card. `ProjectRow` is the compact
archive row used by `/projects`: title, description, stack, status, year, all
inside one link.

### WritingSection / WritingRow

Section is flag-controlled in `src/config.ts` and also guards on at least one
published post. Latest three posts render as plain text rows with date and
read time.

### GitHubActivity

Build-time GraphQL fetch of the contribution calendar. Monochrome 10px squares
on an opacity scale, profile link, no client JS. Renders nothing when disabled,
when `GITHUB_TOKEN` is missing, or when the request fails.

### Contact

Centered italic serif heading, short invitation, mono email row with an
inline-JS Copy button, and a primary mailto CTA. No repeated social links.

### DiagramSlot / ProjectLinks

Slots used inside project MDX bodies. `DiagramSlot` is a labeled 16:9
placeholder for an architecture diagram. `ProjectLinks` renders live/repo
links in mono.

### Button

Bordered, small, mono by default (sans optional). 150ms border/color
transition. Visible focus ring. Renders `<a>` when given `href`, otherwise
`<button>`.

### Frame (portrait and thumbnails)

Image inside a 1px bordered box with an inset frame (8px inset, 1px border)
and 8px corner squares. Squares default to neutral
`rgba(255,255,255,0.35)`; project thumbnails pass their per-project accent
token. Slightly desaturated images. `ratio` prop defaults to `16 / 10`.

### ProjectCard

- 1px border (`--line`), `--surface` background, square or 2px radius.
- Hover: border brightens to `--line-hover` (150ms transition, no movement).
- Top: `Frame` with a 16:10 thumbnail.
- Divider, then serif title (16px) and mono muted description clamped to
  2 lines.
- Footer row: stack tags in mono 12px on the left; status + year in `--dim` on
  the right.
- The whole card is one link. No nested links. Visible focus ring.
- Variant without image: thin diagonal-hatched band instead of a thumbnail.

### SubLabel

Sub-section label row: 10px crosshair icon + UPPERCASE mono label on the
left, optional action (usually a `Button`) on the right, hairline below.

## Behavior and quality

- No animation except 150ms color/border transitions. Respect
  `prefers-reduced-motion`.
- Responsive: below 768px collapse to a single column, hide the outer frame
  and gutter grid, use 20px padding.
- Muted text must stay AA contrast on `--bg` and `--surface`.
- Every interactive element has a visible keyboard focus ring.
- No nested links; each card is a single link.
- No horizontal overflow at 320px.

## File map

```
src/
  config.ts                  Site metadata, links, feature flags
  data/profile.ts            Display handle and hero stack list
  content.config.ts          Project and writing collection schemas
  lib/content.ts             Collection sorting, date and accent helpers
  layouts/BaseLayout.astro
  components/Container.astro
  components/Section.astro
  components/SubLabel.astro
  components/Header.astro
  components/Footer.astro
  components/BlueprintStrip.astro
  components/Button.astro
  components/Frame.astro
  components/ProjectCard.astro
  components/ProjectRow.astro
  components/Hero.astro
  components/SocialLinks.astro
  components/Contact.astro
  components/GitHubActivity.astro
  components/WritingSection.astro
  components/WritingRow.astro
  components/DiagramSlot.astro
  components/ProjectLinks.astro
  content/projects/*.mdx
  content/writing/*.mdx
  pages/index.astro
  pages/projects/index.astro
  pages/projects/[slug].astro
  pages/writing/index.astro
  pages/writing/[slug].astro
  pages/404.astro
  styles/global.css
```
