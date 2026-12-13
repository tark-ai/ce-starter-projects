/**
 * Fails the build when Commerce Engine credentials are absent or VITE_CE_ENV
 * names an unknown environment.
 *
 * Runs before the framework build, including `build:dev`, which resolves the
 * development-mode env files rather than the production ones — the mode is
 * passed as the first argument so the guard checks the files that build will
 * actually read.
 */
import { loadEnv, requireCredentials, requireKnownEnvironment } from "./env.mjs";

const mode = process.argv[2] || "production";
const env = loadEnv(mode);
requireCredentials(env, mode);
requireKnownEnvironment(env);
