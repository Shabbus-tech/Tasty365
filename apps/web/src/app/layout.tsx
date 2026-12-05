import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import { brand } from "@tasty365/core";
import { colors, cssVariables } from "@tasty365/design";
import { SiteHeader, MobileTabBar } from "@/components/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Brand type: Playfair Display 600 for hero headings and recipe titles; DM Sans for everything
// else (700 section headings, 600 buttons, 500 navigation, 400 body and ingredients).
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", weight: ["400", "500", "600", "700"] });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", weight: ["600"] });

export const metadata: Metadata = {
  title: { default: `${brand.name} — ${brand.tagline}`, template: `%s · ${brand.name}` },
  description:
    "Healthy Indian recipes with honest nutrition, daily picks, weekly meal plans and grocery lists.",
  applicationName: brand.name,
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: brand.name, images: [{ url: "/brand/logo.png", width: 1200, height: 829, alt: brand.name }] },
};

export const viewport: Viewport = {
  themeColor: colors.primary,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`h-full antialiased ${dmSans.variable} ${playfair.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssVariables() }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-surface focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-8 pt-4 md:px-8 md:pb-16 md:pt-8">
          {children}
        </main>
        <SiteFooter />
        <MobileTabBar />
      </body>
    </html>
  );
}
