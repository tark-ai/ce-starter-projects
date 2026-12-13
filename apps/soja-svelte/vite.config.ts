import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({ fallback: "404.html" }),
      prerender: {
        crawl: true,
        entries: [
          "/",
          // Reached through a scripted navigation from the header, so crawling
          // never discovers it.
          "/search",
          "/all-products",
          "/about",
          "/our-story",
          "/faq",
          "/privacy-policy",
          "/terms-of-service",
          "/legal/privacy",
          "/legal/terms",
        ],
      },
    }),
  ],
});
