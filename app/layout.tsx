import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://speedconnect.ai"),
  title: {
    default: "SpeedConnect.ai — Free Internet Speed Test",
    template: "%s | SpeedConnect.ai",
  },
  description: "Test your internet speed instantly. Measure download speed, upload speed, ping, and jitter with the most accurate speed test tool. Free, no signup required.",
  keywords: ["internet speed test", "broadband speed test", "wifi speed test", "download speed", "upload speed", "ping test", "network speed"],
  authors: [{ name: "SpeedConnect.ai" }],
  creator: "SpeedConnect.ai",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://speedconnect.ai",
    siteName: "SpeedConnect.ai",
    title: "SpeedConnect.ai — Free Internet Speed Test",
    description: "The most accurate internet speed test. Test download, upload, ping, and jitter in seconds.",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SpeedConnect.ai — Free Internet Speed Test",
    description: "The most accurate internet speed test. Test download, upload, ping, and jitter in seconds.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap" rel="stylesheet" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "SpeedConnect.ai",
              "url": "https://speedconnect.ai",
              "description": "Free internet speed test measuring download, upload, ping, and jitter.",
              "applicationCategory": "NetworkingApplication",
              "operatingSystem": "Any",
              "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
            })
          }}
        />
      </head>
      <body className="min-h-screen bg-bg-primary">
        <Navbar />
        <main className="pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
