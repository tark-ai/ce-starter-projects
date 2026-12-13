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
          "/category/shop",
          "/about/our-story",
          "/about/sustainability",
          "/about/size-guide",
          "/about/customer-care",
          "/about/store-locator",
          "/privacy-policy",
          "/terms-of-service",
        ],
      },
    }),
  ],
});
