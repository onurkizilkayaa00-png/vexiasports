import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Kanit } from "next/font/google";
import "./globals.css";
import GoogleAnalytics from "./_components/GoogleAnalytics";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

/* spor başlıkları için (branş adı, bölüm başlıkları) */
const sport = Kanit({
  variable: "--font-sport",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  metadataBase: new URL("https://www.vexiasports.com"),
  title: "The Vexia Sports | Live Scores, Standings, News & Shorts",
  description: "Live scores, standings, team and player pages, breaking sports news and shorts from football, the NBA and more.",
  applicationName: "The Vexia Sports",
  // haber görselleri başka sitelerde barındırılıyor; yönlendiren adresi göndermemek görsel engellemelerini önler
  referrer: "no-referrer",
  openGraph: { siteName: "The Vexia Sports", type: "website", images: ["/logo-wordmark.png"] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  // Google Search Console doğrulaması: Vercel'de GOOGLE_SITE_VERIFICATION değişkenine meta etiketindeki kod yazılır
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${sport.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <GoogleAnalytics />
      </body>
    </html>
  );
}
