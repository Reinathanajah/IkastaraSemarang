import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import "./globals.css";

// Per-request CSP nonces must be generated while rendering the HTML response.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ikastara Semarang",
  description: "Website resmi Ikastara Semarang",
  icons: {
    icon: "/assets/images/local/favicon.png",
    shortcut: "/assets/images/local/favicon.png",
    apple: "/assets/images/local/favicon.png"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preload" as="image" href="/assets/images/local/bg-homepage-1-lite.webp" fetchPriority="high" />
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
