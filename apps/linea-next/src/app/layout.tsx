/** biome-ignore-all lint/style/useComponentExportOnlyModules: Next.js layout conventions */
import "@fontsource-variable/dm-sans";
import "./globals.css";

import { PoweredByBadge } from "@ce/ui/components/ui/powered-by-badge";
import { getCheckoutOrigin } from "@commercengine/checkout";
import type { Metadata } from "next";
import Footer from "@/components/footer/Footer";
import Header from "@/components/header/Header";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { checkoutConfig, storefront } from "@/lib/storefront";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — Commerce Engine + Next.js Starter Template`,
    template: `%s | ${SITE_NAME}`,
  },
  description: `${SITE_NAME} is a production-ready e-commerce starter template built with Commerce Engine and Next.js. A reference implementation featuring a minimalist jewelry storefront with full catalog, cart, checkout, and search.`,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@commerceengine",
  },
  icons: { icon: "/favicon.svg" },
};

/**
 * The hidden checkout iframe loads on every page. Warming its origin takes the DNS + TLS
 * handshake off that path.
 */
const checkoutOrigin = getCheckoutOrigin(checkoutConfig);

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sdk = storefront.publicStorefront();
  const { data } = await sdk.catalog.listCategories();
  const categories = data?.categories ?? [];

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href={checkoutOrigin} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={checkoutOrigin} />
      </head>
      <body>
        <Providers>
          <div className="min-h-screen bg-background">
            <Header categories={categories} />
            {children}
            <Footer />
            <PoweredByBadge />
          </div>
        </Providers>
      </body>
    </html>
  );
}
