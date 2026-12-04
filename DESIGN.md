# Design System

Source of truth for the portfolio UI. Read this before any UI work. Its rules
override generic defaults and skill suggestions.

**Scope:** design system and page shell only. No page content yet.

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

Color is allowed ONLY for: tiny accent squares in card thumbnails, link hover
states, and the "Open to work" status dot. Everything else is monochrome.

## Typography

All weights are 400. No bold anywhere.

- **Serif** (IBM Plex Serif): name, headings, card titles. Hero/closing
  headings can use italic.
- **Mono** (IBM Plex Mono): labels, metadata, tags, dates, short descriptions.
- **Sans** (IBM Plex Sans): nav, buttons, and long-form paragraphs.

Sizes:

- Hero heading: `clamp(32px, 5vw, 44px)`
- Section title: ~28px
- Card title: 16–17px
- Short description: 15px mono
- Meta: 12–13px mono
- Body paragraphs: 16px sans at line-height 1.7

Hierarchy comes from family and gray level, never font-weight.

## Container and layout

- Centered container, max-width 960px, horizontal padding 40px desktop /
  20px mobile.
- Container has 1px dashed vertical hairlines on both sides (low opacity) and
  a `--surface` background. Gutters outside use `--bg`.
- Sections are separated by full-width 1px hairlines inside the container,
  with ~64px vertical padding.
- Section header pattern: serif title + muted mono description, then a
  hairline.
- Sub-section label pattern: small icon + UPPERCASE mono label on the left,
  a small bordered button on the right.

## Background pattern

- Outside the container: a very faint grid (48px cells, ~3–4% white lines),
  masked so it fades out downward.
- Outer frame: two vertical hairlines ~48px in from the viewport edges
  (hidden below 1024px).
- Small + crosshair or 5px square markers where container edges meet section
  hairlines. Built into the reusable `<Section>` component using
  pseudo-elements.
- Subtle only. If the pattern is noticeable at first glance, reduce the
  opacity.

## Components

### BaseLayout

Owns the document shell: fonts, global styles, meta/OG/Twitter tags, canonical
URL, favicon, fixed background grid, outer frame, skip link, and the content
layer above the pattern.

### Container

Centered 960px column, `--surface` background, dashed side hairlines, and the
shared horizontal padding token (`--container-pad`).

### Section

Full-width hairline separator, 64px vertical padding, optional serif title and
mono description. Renders 5px square markers on the left and right container
edges wherever a separator hairline meets them.

### Header

Name/monogram on the left; Projects and Contact links, plus a small bordered
Resume button on the right. Hairline underneath.

### Footer (shell only)

Hairline above. Monospace meta line: copyright on the left, "Open to work"
status with the single accent dot on the right.

### Button

Bordered, small, mono by default (sans optional). 150ms border/color
transition. Visible focus ring. Renders `<a>` when given `href`, otherwise
`<button>`.

### Frame (portrait and thumbnails)

Image inside a 1px bordered box with an inset frame (8px inset, 1px border)
and 8px accent squares in the corners (optional via prop). Slightly
desaturated images. `ratio` prop defaults to `16 / 10`.

### ProjectCard

- 1px border (`--line`), `--surface` background, square or 2px radius.
- Hover: border brightens to `--line-hover` (150ms transition, no movement).
- Top: `Frame` with a 16:10 thumbnail.
- Divider, then serif title (16px) and mono muted description clamped to
  2 lines.
- Footer row: tech tags in mono 12px on the left; status + year in `--dim` on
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
  layouts/BaseLayout.astro
  components/Container.astro
  components/Section.astro
  components/SubLabel.astro
  components/Header.astro
  components/Footer.astro
  components/Button.astro
  components/Frame.astro
  components/ProjectCard.astro
  data/projects.ts
  pages/index.astro
  styles/global.css
```
