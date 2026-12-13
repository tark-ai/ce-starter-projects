import { defineEnvVars } from "@sveltejs/kit/env";

/**
 * Public, build-time storefront settings (inlined into the static output). Import them from
 * `$app/env/public`. Copy `.env.example` to `.env.local` for local development.
 */
export const variables = defineEnvVars({
  PUBLIC_STORE_ID: {
    public: true,
    static: true,
    description: "Commerce Engine store id",
  },
  PUBLIC_API_KEY: {
    public: true,
    static: true,
    description: "Commerce Engine public (storefront) API key",
  },
  PUBLIC_CE_ENV: {
    public: true,
    static: true,
    description: '"staging" (the default when unset) or "production"',
    schema: (value) => value,
  },
});
