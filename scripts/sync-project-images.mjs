// Copy local project thumbnails into the static export's public directory.
//
// Cards resolve thumbnails by project slug at build time and fall back to a
// tracked SVG when no matching file exists, so adding an image only requires
// dropping `<slug>.<png|jpg|webp|...>` into one of the source directories.

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { join } from "node:path";

const sourceDirs = [
  join(process.cwd(), "assets", "coverimage", "projects"),
  // Alternate path kept in sync in case thumbnails are moved here later.
  join(process.cwd(), "assets", "thumbnail", "projects"),
];
const targetDir = join(process.cwd(), "public", "images", "projects");
const imageExtensions = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".avif",
  ".svg",
]);

const sources = [];
for (const dir of sourceDirs) {
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith(".")) continue;
    const path = join(dir, name);
    if (!statSync(path).isFile()) continue;
    if (!imageExtensions.has(name.slice(name.lastIndexOf(".")).toLowerCase())) {
      continue;
    }
    sources.push({ path, name });
  }
}

// Rebuild the generated directory so removed thumbnails do not linger.
rmSync(targetDir, { recursive: true, force: true });

if (sources.length === 0) {
  console.log(
    "[projects] No local thumbnails found; cards will use the fallback image.",
  );
} else {
  mkdirSync(targetDir, { recursive: true });
  for (const source of sources) {
    copyFileSync(source.path, join(targetDir, source.name));
  }
  console.log(
    `[projects] Synced ${sources.length} thumbnail(s) -> public/images/projects/`,
  );
}
