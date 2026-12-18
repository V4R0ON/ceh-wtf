import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Inter, Cairo, Silkscreen } from "next/font/google";
import "./globals.css";
import { LanguageProvider, Lang } from "@/context/LanguageContext";
import { ThemeProvider, Theme } from "@/context/ThemeContext";
import { COOKIE_KEYS } from "@/lib/cookies";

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

export const metadata: Metadata = {
  title: "Viagra Cheat — Rob Run, MTA, FiveM & Brawlhalla",
  description:
    "Viagra Cheat official showcase, Rob Run Cheat features, Boost & Get Rewarded program, and live multi-currency pricing.",
  icons: {
    icon: "/logo.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const savedLang = cookieStore.get(COOKIE_KEYS.LANG)?.value;
  const savedTheme = cookieStore.get(COOKIE_KEYS.THEME)?.value;

  const initialLang: Lang = savedLang === "en" ? "en" : "ar";
  const initialTheme: Theme = savedTheme === "dark" ? "dark" : "light";

  return (
    <html
      lang={initialLang}
      dir={initialLang === "ar" ? "rtl" : "ltr"}
      className={`${inter.variable} ${cairo.variable} ${silkscreen.variable}${
        initialTheme === "dark" ? " dark" : ""
      }`}
    >
      <body className="min-h-screen bg-white dark:bg-[#09090b] text-[#1d1d1f] dark:text-[#f5f5f7] antialiased selection:bg-[#1d1d1f] selection:text-white dark:selection:bg-white dark:selection:text-[#09090b]">
        <ThemeProvider initialTheme={initialTheme}>
          <LanguageProvider initialLang={initialLang}>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
