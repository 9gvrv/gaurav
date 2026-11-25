# Gaurav Raut

My personal portfolio — a single page about who I am, what I'm working on now, my projects, and how to reach me.

**Live site:** https://gaurav-raut.pages.dev

![Preview of gaurav-raut.pages.dev](https://gaurav-raut.pages.dev/opengraph-image)

## Updating the résumé

Replace the PDF in `assets/resume/` — the filename does not matter. `pnpm dev`
and `pnpm build` mirror the PDF to the stable path `/resume/cv.pdf`, which the
`/resume` page embeds and offers as a download. Updating the file and pushing
is all it takes to publish a new version on the next deploy.

Use `pnpm sync:resume` to refresh the served copy without starting the site.
