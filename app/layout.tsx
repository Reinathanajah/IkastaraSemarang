import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import "./globals.css";

const siteUrl = "https://ikastarasmg.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ikastara Semarang",
    template: "%s | Ikastara Semarang",
  },
  description: "Website resmi Ikastara Semarang - Ikatan Alumni SMA Taruna Nusantara Pengurus Daerah Semarang.",
  icons: {
    icon: "/assets/images/local/favicon.png",
    shortcut: "/assets/images/local/favicon.png",
    apple: "/assets/images/local/favicon.png"
  },
  openGraph: {
    title: "Ikastara Semarang",
    description: "Website resmi Ikastara Semarang - Ikatan Alumni SMA Taruna Nusantara Pengurus Daerah Semarang.",
    url: siteUrl,
    siteName: "Ikastara Semarang",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ikastara Semarang",
    description: "Website resmi Ikastara Semarang - Ikatan Alumni SMA Taruna Nusantara Pengurus Daerah Semarang.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      "name": "Ikastara Semarang",
      "url": siteUrl,
      "logo": `${siteUrl}/assets/images/local/favicon.png`,
      "description": "Ikatan Alumni SMA Taruna Nusantara Pengurus Daerah Semarang"
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      "url": siteUrl,
      "name": "Ikastara Semarang",
      "publisher": { "@id": `${siteUrl}/#organization` }
    }
  ]
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
