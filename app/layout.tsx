import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://speedconnect.ai"),
  title: {
    default: "SpeedConnect.ai — Internet Speed Test",
    template: "%s | SpeedConnect.ai",
  },
  description: "Test your internet speed instantly. Measure download, upload, ping, and jitter with the most accurate free speed test tool.",
  keywords: ["internet speed test", "broadband speed", "wifi speed", "download speed", "upload speed", "ping test"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://speedconnect.ai",
    siteName: "SpeedConnect.ai",
    title: "SpeedConnect.ai — Internet Speed Test",
    description: "The most accurate internet speed test. Real download, upload, ping, and jitter measurements in seconds.",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SpeedConnect.ai — Internet Speed Test",
    description: "Free, accurate internet speed test. No signup required.",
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
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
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
        }} />
      </head>
      <body className="min-h-screen bg-bg-base">
        <div className="blob-1" aria-hidden />
        <div className="blob-2" aria-hidden />
        <div className="blob-3" aria-hidden />
        <div className="relative z-10">
          <Navbar />
          <main className="pt-16">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
