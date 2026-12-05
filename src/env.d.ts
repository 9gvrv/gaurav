/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Build-time token for the GitHub GraphQL contributions query. */
  readonly GITHUB_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
