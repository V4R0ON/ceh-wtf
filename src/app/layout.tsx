import type { Metadata, Viewport } from "next";
import { Inter, Cairo, Silkscreen } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { CartProvider } from "@/context/CartContext";
import { CartDrawer } from "@/components/CartDrawer";
import { CookieNotice } from "@/components/CookieNotice";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const silkscreen = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1d1d1f",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ceh.wtf"),
  title: {
    default: "Viagra Cheat — Rob Run, MTA, FiveM & Brawlhalla",
    template: "%s | Viagra Cheat",
  },
  description:
    "Viagra Rob Run Cheat — Available now with Private License System, Aim Assist, 2D/3D Radar, 136 Skin Customizations, and Integrated Device Spoofer. MTA, FiveM & Brawlhalla arriving soon.",
  keywords: [
    "Viagra Cheat",
    "Viagra Rob Run",
    "Rob Run Cheat",
    "Cheat MTA",
    "Viagra FiveM",
    "Viagra Brawlhalla",
    "ceh.wtf",
    "discord.gg/c-h",
  ],
  alternates: {
    canonical: "https://ceh.wtf",
  },
  openGraph: {
    type: "website",
    url: "https://ceh.wtf",
    siteName: "Viagra Cheat",
    title: "Viagra Cheat — Rob Run Available Now",
    description:
      "Private License System • Aim Assist & FOV • Live 3D Radar • 136 Skins • Device Spoofer • Egypt 50 EGP / Global $1.00 • discord.gg/c-h",
    images: [
      {
        url: "https://ceh.wtf/images/rob-run.jpg",
        width: 1280,
        height: 720,
        alt: "Viagra Rob Run Cheat",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Viagra Cheat — Rob Run Available Now",
    description:
      "Private License System • Aim Assist • Live 3D Radar • 136 Skins • Device Spoofer • discord.gg/c-h",
    images: ["https://ceh.wtf/images/rob-run.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Viagra Cheat",
    applicationCategory: "GameApplication",
    operatingSystem: "Windows x64",
    url: "https://ceh.wtf",
    image: "https://ceh.wtf/images/rob-run.jpg",
    description:
      "Viagra Rob Run Cheat featuring Private License System, Aim Assist, 2D/3D Radar, 136 Skin Customizations, and Integrated Device Spoofer.",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: "1.00",
      highPrice: "60.00",
      offerCount: "5",
    },
  };

  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${inter.variable} ${cairo.variable} ${silkscreen.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-white dark:bg-[#09090b] text-[#1d1d1f] dark:text-[#f5f5f7] antialiased selection:bg-[#1d1d1f] selection:text-white dark:selection:bg-white dark:selection:text-[#09090b]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <LanguageProvider>
            <CartProvider>
              {children}
              <CartDrawer />
              <CookieNotice />
            </CartProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
