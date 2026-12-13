<script lang="ts">
import { page } from "$app/state";
import { goto } from "$app/navigation";
import "../app.css";
import type { Snippet } from "svelte";
import { onMount } from "svelte";
import Footer from "#lib/components/Footer.svelte";
import Navigation from "#lib/components/Navigation.svelte";
import PoweredByBadge from "#lib/components/PoweredByBadge.svelte";
import { OG_IMAGE, SITE_NAME, TWITTER_SITE } from "#lib/seo.js";
import { initStorefront, storefront, teardownStorefront } from "#lib/storefront.js";
import { wishlist } from "#lib/wishlist.svelte.js";
import type { LayoutData } from "./$types";

let { data, children }: { data: LayoutData; children: Snippet } = $props();

onMount(() => {
  initStorefront()
    .then(() => wishlist.load())
    .catch((error) => {
      // Surface the failure instead of leaving an unhandled rejection; cart and
      // wishlist will simply be unavailable until the next successful init.
      // biome-ignore lint/suspicious/noConsole: surface bootstrap failures
      console.error("Storefront bootstrap failed:", error);
    });

  // WebMCP tools. Registered alongside the bootstrap rather than after it: registration
  // only declares the tools, and each one reports a retryable failure if it is called
  // before the session and checkout are ready. `lifecycle` cancels a registration still
  // in flight; `registration` revokes the tools once one has landed.
  const lifecycle = new AbortController();
  let registration: AbortController | null = null;

  Promise.all([
    import("@commercengine/ai/webmcp"),
    import("@commercengine/ai/checkout"),
    import("@commercengine/checkout"),
    import("#lib/commerce-seo.config.js"),
  ])
    .then(([{ registerCommerceWebMcp }, { createHostedCheckoutBridge }, { getCheckout }, { routes, site }]) =>
      registerCommerceWebMcp({
        storefront,
        siteUrl: site.url,
        routes,
        checkout: createHostedCheckoutBridge({ getState: () => getCheckout() }),
        navigation: { navigate: (url) => goto(url) },
        signal: lifecycle.signal,
        diagnostics: import.meta.env.DEV
          ? // biome-ignore lint/suspicious/noConsole: development diagnostic
            (event) => console.info("[commerce-ai]", event.code, event.message ?? "")
          : undefined,
      })
    )
    .then((controller) => {
      if (lifecycle.signal.aborted) controller?.abort();
      else registration = controller;
    })
    .catch((error) => {
      // biome-ignore lint/suspicious/noConsole: surface registration failures
      if (!lifecycle.signal.aborted) console.error("[commerce-ai] registration failed", error);
    });

  return () => {
    lifecycle.abort();
    registration?.abort();
    teardownStorefront();
  };
});
</script>

<svelte:head>
	<link rel="preconnect" href={data.checkoutOrigin} crossorigin="anonymous" />
	<link rel="dns-prefetch" href={data.checkoutOrigin} />
	{#if !page.data.seoHead}
		<meta property="og:site_name" content={SITE_NAME} />
		{#if OG_IMAGE}
			<meta property="og:image" content={OG_IMAGE} />
			<meta property="og:image:width" content="1200" />
			<meta property="og:image:height" content="630" />
		{/if}
		<meta name="twitter:card" content={OG_IMAGE ? 'summary_large_image' : 'summary'} />
	{/if}
	<meta name="twitter:site" content={TWITTER_SITE} />
</svelte:head>

<Navigation categories={data.categories} />
<main class="min-h-screen">
	{@render children()}
</main>
<Footer />
<PoweredByBadge />
