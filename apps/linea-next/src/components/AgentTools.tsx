"use client";

import { createHostedCheckoutBridge } from "@commercengine/ai/checkout";
import { registerCommerceWebMcp } from "@commercengine/ai/webmcp";
import { getCheckout } from "@commercengine/checkout";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { routes, site } from "@/lib/commerce-seo.config";
import { storefront } from "@/lib/storefront";

/**
 * Registers this storefront's WebMCP tools so an agent can search the catalog, resolve
 * variants, navigate, and work with the shopper's real cart.
 *
 * A no-op in browsers without WebMCP; the package reports which happened via `diagnostics`.
 */
export function AgentTools() {
  const router = useRouter();

  useEffect(() => {
    // `lifecycle` cancels a registration still in flight; the returned controller revokes one that
    // finished. Strict Mode's mount → cleanup → mount needs both, or the second pass collides with
    // the first's tool names.
    const lifecycle = new AbortController();
    let registration: AbortController | null = null;

    registerCommerceWebMcp({
      storefront,
      siteUrl: site.url,
      routes,
      checkout: createHostedCheckoutBridge({ getState: () => getCheckout() }),
      navigation: { navigate: (url) => router.push(url) },
      signal: lifecycle.signal,
      // The package reports the outcome; `unsupported` is the ordinary case in a browser
      // without WebMCP, not a fault.
      diagnostics:
        process.env.NODE_ENV === "development"
          ? // biome-ignore lint/suspicious/noConsole: development diagnostic
            (event) => console.info("[commerce-ai]", event.code, event.message ?? "")
          : undefined,
    })
      .then((controller) => {
        if (lifecycle.signal.aborted) controller?.abort();
        else registration = controller;
      })
      .catch((error) => {
        // An abort is this effect's own cleanup arriving, not a failure.
        // biome-ignore lint/suspicious/noConsole: surface registration failures for debugging
        if (!lifecycle.signal.aborted) console.error("[commerce-ai] registration failed", error);
      });

    return () => {
      lifecycle.abort();
      registration?.abort();
    };
  }, [router]);

  return null;
}
