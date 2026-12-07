import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const contentDirectories = ['projects', 'writing'].map((name) =>
  fileURLToPath(new URL(`../src/content/${name}/`, import.meta.url)),
);

const markdownFiles = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) return markdownFiles(file);
    return entry.isFile() && !entry.name.startsWith('_') && /\.mdx?$/.test(entry.name)
      ? [file]
      : [];
  });

const projectFiles = markdownFiles(contentDirectories[0]);
const contentFiles = contentDirectories.flatMap(markdownFiles);

if (projectFiles.length === 0) {
  console.error(
    'Homepage cannot render projects: no project entries found in src/content/projects/.',
  );
  process.exitCode = 1;
}

const invalidUrlFiles = contentFiles.filter((file) =>
  /example\.com/i.test(readFileSync(file, 'utf8')),
);

// TODO markers inside MDX comments are authoring notes, not visible copy.
const stripComments = (source) =>
  source.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<!--[\s\S]*?-->/g, '');

const todoFiles = contentFiles.filter((file) =>
  /\bTODO\b/.test(stripComments(readFileSync(file, 'utf8'))),
);

if (invalidUrlFiles.length > 0) {
  console.error('Content must not contain example.com URLs:');
  for (const file of invalidUrlFiles) {
    console.error(`- ${file}`);
  }
  process.exitCode = 1;
}

if (todoFiles.length > 0) {
  console.error('Content must not ship with visible TODO markers:');
  for (const file of todoFiles) {
    console.error(`- ${file}`);
  }
  process.exitCode = 1;
}
