// Mirror the latest résumé PDF from assets/resume into public/resume.
//
// The site is a static export, so only files under public/ are copied into the
// deployed output. Keeping the source of truth in assets/resume means a push
// that updates the PDF automatically ships the new file on the next build —
// there is no second copy to remember to replace by hand.
//
// The destination has a stable name (cv.pdf), so pages and download links
// never change when the source file is renamed or replaced.

import { copyFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const sourceDir = join(process.cwd(), "assets", "resume");
const targetDir = join(process.cwd(), "public", "resume");
const targetFile = join(targetDir, "cv.pdf");

let pdfs;
try {
  pdfs = readdirSync(sourceDir)
    .filter((name) => name.toLowerCase().endsWith(".pdf"))
    .filter((name) => statSync(join(sourceDir, name)).isFile())
    .sort((a, b) => a.localeCompare(b));
} catch (error) {
  console.error(
    `[resume] Could not read ${sourceDir}: ${error.message}. ` +
      "Put the résumé PDF in assets/resume/ before building.",
  );
  process.exit(1);
}

if (pdfs.length === 0) {
  console.error(
    "[resume] No PDF found in assets/resume/. " +
      "Put the résumé PDF there before building.",
  );
  process.exit(1);
}

if (pdfs.length > 1) {
  console.warn(
    `[resume] Found ${pdfs.length} PDFs in assets/resume/ ` +
      `(${pdfs.join(", ")}); using "${pdfs[0]}". ` +
      "Keep a single PDF there to avoid ambiguity.",
  );
}

mkdirSync(targetDir, { recursive: true });
copyFileSync(join(sourceDir, pdfs[0]), targetFile);
console.log(`[resume] ${pdfs[0]} -> public/resume/cv.pdf`);
