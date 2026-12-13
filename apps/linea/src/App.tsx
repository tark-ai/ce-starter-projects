import { PoweredByBadge } from "@ce/ui/components/ui/powered-by-badge";
import { Toaster as Sonner } from "@ce/ui/components/ui/sonner";
import { Toaster } from "@ce/ui/components/ui/toaster";
import { TooltipProvider } from "@ce/ui/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import ScrollToTop from "./components/ScrollToTop";
import { destroyCheckout, initStorefront, registerAgentTools } from "./lib/storefront";
import { WishlistProvider } from "./lib/wishlist";
import Index from "./pages/Index";

const Category = lazy(() => import("./pages/Category"));
const Search = lazy(() => import("./pages/Search"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const OurStory = lazy(() => import("./pages/about/OurStory"));
const Sustainability = lazy(() => import("./pages/about/Sustainability"));
const SizeGuide = lazy(() => import("./pages/about/SizeGuide"));
const CustomerCare = lazy(() => import("./pages/about/CustomerCare"));
const StoreLocator = lazy(() => import("./pages/about/StoreLocator"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    // Cancels a registration still in flight on unmount; `agentTools` revokes one that finished.
    const lifecycle = new AbortController();
    let agentTools: AbortController | null = null;

    // Registration only declares capabilities. Public catalog tools should still exist while the
    // anonymous session or Hosted Checkout is starting (or even if that bootstrap fails).
    void registerAgentTools((url) => {
      window.history.pushState({}, "", url);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, lifecycle.signal)
      .then((controller) => {
        if (lifecycle.signal.aborted) controller?.abort();
        else agentTools = controller;
      })
      .catch((error) => {
        // A cancelled registration rejects too; that is this effect's own cleanup, not a fault.
        if (lifecycle.signal.aborted) return;
        // biome-ignore lint/suspicious/noConsole: surface registration failures for debugging
        console.error("Failed to register Commerce Engine agent tools:", error);
      });

    void initStorefront()
      .then(() => {
        if (active) setReady(true);
      })
      .catch((err) => {
        // biome-ignore lint/suspicious/noConsole: surface SDK init failures for debugging
        console.error("Failed to initialize storefront:", err);
        if (active) setReady(true); // Still show the app so error boundary can catch render errors
      });

    return () => {
      active = false;
      lifecycle.abort();
      agentTools?.abort();
      destroyCheckout();
    };
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground text-sm font-light">Loading...</div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <WishlistProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <PoweredByBadge />
          <BrowserRouter>
            <ScrollToTop />
            <ErrorBoundary>
              <Suspense fallback={<div className="min-h-screen bg-background" />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/category/:category" element={<Category />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/product/:slug" element={<ProductDetail />} />
                  <Route path="/about/our-story" element={<OurStory />} />
                  <Route path="/about/sustainability" element={<Sustainability />} />
                  <Route path="/about/size-guide" element={<SizeGuide />} />
                  <Route path="/about/customer-care" element={<CustomerCare />} />
                  <Route path="/about/store-locator" element={<StoreLocator />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/terms-of-service" element={<TermsOfService />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </BrowserRouter>
        </TooltipProvider>
      </WishlistProvider>
    </QueryClientProvider>
  );
};

export default App;
