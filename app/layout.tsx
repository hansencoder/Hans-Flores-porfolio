import type { Metadata, Viewport } from "next";
import { PORTFOLIO_CONFIG } from "@/data/portfolio-config";
import { DevToolsGuard } from "@/components/DevToolsGuard";
import "./globals.css";

// REPLACE_WITH_YOUR_DATA: Site title and meta description from config
export const metadata: Metadata = {
  metadataBase: new URL("https://example.com"),
  title: PORTFOLIO_CONFIG.meta.title,
  description: PORTFOLIO_CONFIG.meta.description,
  authors: [{ name: PORTFOLIO_CONFIG.meta.author }],
  openGraph: {
    title: PORTFOLIO_CONFIG.meta.title,
    description: PORTFOLIO_CONFIG.meta.description,
    siteName: PORTFOLIO_CONFIG.meta.title,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PORTFOLIO_CONFIG.meta.title,
    description: PORTFOLIO_CONFIG.meta.description,
  },
};

export const viewport: Viewport = {
  themeColor: PORTFOLIO_CONFIG.meta.themeColor,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-[var(--background)] text-[var(--ink)] select-none">
        <DevToolsGuard />
        {children}
      </body>
    </html>
  );
}
