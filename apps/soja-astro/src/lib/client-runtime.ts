import { swapFunctions, type TransitionBeforeSwapEvent } from "astro:transitions/client";
import { getCheckout } from "@commercengine/checkout";
import { routes, site } from "@/lib/commerce-seo.config";
import { initStorefront, storefront } from "@/lib/storefront-client";

const PAGE_CONTENT_SELECTOR = "[data-page-content]";

let runtimeInstalled = false;

function bootstrapStorefront() {
  // Idempotent: checkout starts once per document, the session bootstrap is memoized.
  void initStorefront().catch((error) => {
    // Retried on the next `astro:page-load`; session-bound calls also mint on demand.
    // biome-ignore lint/suspicious/noConsole: session and checkout bootstrap failures must not be silent
    console.error("[storefront] bootstrap failed", error);
  });
}

function isBeforeSwapEvent(event: Event): event is TransitionBeforeSwapEvent {
  return "newDocument" in event && "swap" in event;
}

// Swap only the page content so the persistent shell islands (header, footer,
// toasts) keep their React state across a view transition.
function onBeforeSwap(event: Event) {
  if (!isBeforeSwapEvent(event)) return;

  event.swap = () => {
    swapFunctions.deselectScripts(event.newDocument);
    swapFunctions.swapRootAttributes(event.newDocument);
    swapFunctions.swapHeadElements(event.newDocument);
    const restoreFocus = swapFunctions.saveFocus();

    const nextContent = event.newDocument.querySelector(PAGE_CONTENT_SELECTOR);
    const currentContent = document.querySelector(PAGE_CONTENT_SELECTOR);

    if (nextContent && currentContent) {
      swapFunctions.swapBodyElement(nextContent as HTMLElement, currentContent as HTMLElement);
    } else {
      swapFunctions.swapBodyElement(event.newDocument.body, document.body);
    }

    restoreFocus();
  };
}

/**
 * WebMCP tools, following the @commercengine/ai Astro recipe. Each `astro:page-load` aborts the
 * previous registration, and one still in progress, before starting the next, so a navigation
 * can never leave two registrations claiming the same tool names.
 *
 * `lifecycle` cancels a registration that has not finished; `registration` revokes one that did.
 */
let lifecycle: AbortController | null = null;
let registration: AbortController | null = null;

function registerAgentTools() {
  lifecycle?.abort();
  registration?.abort();
  registration = null;

  const current = new AbortController();
  lifecycle = current;

  void (async () => {
    const [{ registerCommerceWebMcp }, { createHostedCheckoutBridge }] = await Promise.all([
      import("@commercengine/ai/webmcp"),
      import("@commercengine/ai/checkout"),
    ]);
    if (current.signal.aborted) return;

    const controller = await registerCommerceWebMcp({
      storefront,
      siteUrl: site.url,
      routes,
      checkout: createHostedCheckoutBridge({ getState: () => getCheckout() }),
      navigation: {
        navigate: (url) => {
          window.location.href = url;
        },
      },
      signal: current.signal,
      // The package reports the outcome; `unsupported` is the ordinary case in a browser
      // without WebMCP, not a fault.
      diagnostics: import.meta.env.DEV
        ? // biome-ignore lint/suspicious/noConsole: development diagnostic
          (event) => console.info("[commerce-ai]", event.code, event.message ?? "")
        : undefined,
    });

    if (current.signal.aborted) controller?.abort();
    else registration = controller;
  })().catch((error) => {
    // A cancelled registration is our own cleanup arriving, not a fault.
    if (current.signal.aborted) return;
    // biome-ignore lint/suspicious/noConsole: registration failures are otherwise invisible
    console.error("[commerce-ai] registration failed", error);
  });
}

export function installSojaClientRuntime() {
  if (runtimeInstalled) return;
  runtimeInstalled = true;

  document.addEventListener("astro:page-load", bootstrapStorefront);
  document.addEventListener("astro:page-load", registerAgentTools);
  document.addEventListener("astro:before-swap", onBeforeSwap);

  bootstrapStorefront();
}
