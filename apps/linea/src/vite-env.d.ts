/// <reference types="vite/client" />

/** Set by vite.config.ts: whether this build is the canonical production site. */
declare const __SEO_INDEXABLE__: boolean;

declare module "@fontsource-variable/dm-sans";

interface ImportMetaEnv {
  readonly VITE_STORE_ID: string;
  readonly VITE_API_KEY: string;
  readonly VITE_CE_ENV: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
