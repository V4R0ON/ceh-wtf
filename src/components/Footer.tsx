"use client";

import React from "react";
import Link from "next/link";
import Marquee from "react-fast-marquee";
import { PaymentIcon } from "react-svg-credit-card-payment-icons";
import {
  ArrowUpRight,
  Activity,
  DollarSign,
  ShieldCheck,
  Crosshair,
  Radar,
  KeyRound,
  Gift,
  Sparkles,
  Zap,
  Lock,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { DISCORD_URL } from "@/data/cheatData";

/* Custom-drawn Discord SVG Icon */
function DiscordGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  );
}

/* Custom-drawn Viagra Hexagon V Emblem */
function ViagraHexGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" />
      <path d="M8.5 8.5L12 16l3.5-7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Payment Method Custom SVG Glyphs */
function BinanceIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-[#F0B90B]">
      <path d="M12 2L6.6 7.4l2 2L12 6l3.4 3.4 2-2L12 2zm-8 8l-2 2 2 2 2-2-2-2zm16 0l-2 2 2 2 2-2-2-2zm-8-1.4L9.4 11.2 12 13.8l2.6-2.6L12 8.6zm0 9.4l-3.4-3.4-2 2L12 22l5.4-5.4-2-2L12 18z" />
    </svg>
  );
}

function PayPalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-[#0070BA]">
      <path d="M7.5 20.5H4.2a.7.7 0 0 1-.69-.82L6.1 4.1A1 1 0 0 1 7.09 3.25h6.1c2.8 0 4.55 1.35 4.18 4.05-.42 3.05-2.45 4.7-5.5 4.7H9.6l-.9 5.5a.7.7 0 0 1-.69.6H7.5Zm11.1-10.9c-.27 2.9-2.25 4.65-5.35 4.65h-1.8l-.85 5.25a.65.65 0 0 0 .64.75h2.6a.7.7 0 0 0 .69-.58l.55-3.42h1.35c2.65 0 4.45-1.35 4.8-3.85.22-1.55-.35-2.65-1.45-3.15-.35-.15-.75-.25-1.18-.28.05.2.05.42 0 .63Z" />
    </svg>
  );
}

function InstaPayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <rect x="2" y="2" width="20" height="20" rx="6" className="fill-[#6D28D9]" />
      <path d="M13.2 6.5L8.5 13h4l-1.7 4.5 4.7-6.5h-4l1.7-4.5z" fill="#FFFFFF" />
    </svg>
  );
}

function OrangeCashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#FF7900" />
      <rect x="6" y="15.5" width="12" height="2.4" rx="1" fill="#FFFFFF" />
      <circle cx="12" cy="10" r="3" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}

function MastercardIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-6">
      <circle cx="9" cy="12" r="6.5" fill="#EB001B" />
      <circle cx="15" cy="12" r="6.5" fill="#F79E1B" fillOpacity="0.9" />
    </svg>
  );
}

function ApplePayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-[#1d1d1f] dark:text-white">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
    </svg>
  );
}

export function Footer() {
  const { lang } = useLanguage();

  const ribbonTopItems = [
    { icon: <ViagraHexGlyph className="h-4 w-4" />, text: "VIAGRA ROB RUN CHEAT" },
    { icon: <Zap className="h-4 w-4" />, text: "AVAILABLE NOW" },
    { icon: <ShieldCheck className="h-4 w-4" />, text: "SAFE & UNDETECTED" },
    { icon: <DiscordGlyph className="h-4 w-4" />, text: "DISCORD.GG/C-H" },
    { icon: <Crosshair className="h-4 w-4" />, text: "AIM ASSIST & FOV" },
    { icon: <Radar className="h-4 w-4" />, text: "LIVE 3D RADAR" },
  ];

  const ribbonMiddleItems = [
    { icon: <Gift className="h-4 w-4" />, text: "2 BOOSTS = 4H FREE KEY + 10% OFF" },
    { icon: <KeyRound className="h-4 w-4" />, text: "ROBRUN & SPOOFER FROM $5.00" },
    { icon: <Sparkles className="h-4 w-4" />, text: "136 SKIN CUSTOMIZATIONS" },
    { icon: <ShieldCheck className="h-4 w-4" />, text: "DEVICE SPOOFER INCLUDED" },
  ];

  const ribbonBottomItems = [
    { icon: <ViagraHexGlyph className="h-4 w-4" />, text: "CHEAT MTA • SOON" },
    { icon: <ViagraHexGlyph className="h-4 w-4" />, text: "VIAGRA・FIVEM • SOON" },
    { icon: <ViagraHexGlyph className="h-4 w-4" />, text: "VIAGRA・BRAWLHALLA • SOON" },
    { icon: <DiscordGlyph className="h-4 w-4" />, text: "24/7 TICKET SUPPORT" },
  ];

  const paymentMethods = [
    {
      name: "Binance Pay",
      subAr: "كريبتو / USDT",
      subEn: "Crypto • USDT",
      icon: <BinanceIcon />,
    },
    {
      name: "PayPal",
      subAr: "دفع عالمي فوري",
      subEn: "Global Instant",
      icon: <PayPalIcon />,
    },
    {
      name: "InstaPay",
      subAr: "تحويل فوري مصر",
      subEn: "Egypt Instant",
      icon: <InstaPayIcon />,
    },
    {
      name: "Orange Cash",
      subAr: "محفظة إلكترونية",
      subEn: "Mobile Wallet",
      icon: <OrangeCashIcon />,
    },
    {
      name: "Mastercard",
      subAr: "بطاقة بنكية",
      subEn: "Credit / Debit",
      icon: <MastercardIcon />,
    },
    {
      name: "Apple Pay",
      subAr: "دفع سريع iOS",
      subEn: "Express Pay",
      icon: <ApplePayIcon />,
    },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-black/[0.06] dark:border-white/[0.08] bg-[#f5f5f7] dark:bg-[#0c0c0e]">
      {/* KINETIC CROSSING RIBBONS BAND */}
      <div
        dir="ltr"
        className="relative h-60 sm:h-64 w-full overflow-hidden border-b border-black/[0.08] dark:border-white/[0.08] bg-[#ebebf0] dark:bg-[#09090b]"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(45deg, rgba(0,0,0,0.08) 1px, transparent 1px), linear-gradient(-45deg, rgba(0,0,0,0.08) 1px, transparent 1px)",
            backgroundSize: "34px 34px",
          }}
        />

        <div className="absolute -inset-x-10 top-6 -rotate-3 bg-[#111114] text-white border-y border-white/20 py-2.5 shadow-xl">
          <Marquee speed={46} gradient={false} autoFill>
            <div className="flex items-center">
              {ribbonTopItems.map((item, idx) => (
                <span
                  key={idx}
                  className="mx-5 inline-flex items-center gap-2.5 text-[13px] sm:text-[14px] font-bold tracking-[0.12em] uppercase whitespace-nowrap"
                >
                  {item.icon}
                  <span>{item.text}</span>
                  <span className="ms-4 text-white/30">///</span>
                </span>
              ))}
            </div>
          </Marquee>
        </div>

        <div className="absolute -inset-x-10 top-24 rotate-2 bg-white text-[#1d1d1f] border-y-2 border-[#1d1d1f] py-3 shadow-2xl z-10">
          <Marquee speed={56} direction="right" gradient={false} autoFill>
            <div className="flex items-center">
              {ribbonMiddleItems.map((item, idx) => (
                <span
                  key={idx}
                  className="mx-6 inline-flex items-center gap-2.5 text-[14px] sm:text-[15px] font-extrabold tracking-[0.08em] uppercase whitespace-nowrap"
                >
                  {item.icon}
                  <span>{item.text}</span>
                  <span className="ms-4 text-black/25">•</span>
                </span>
              ))}
            </div>
          </Marquee>
        </div>

        <div className="absolute -inset-x-10 bottom-5 -rotate-1 bg-[#1d1d1f] text-[#f5f5f7] border-y border-white/15 py-2.5 shadow-lg">
          <Marquee speed={38} gradient={false} autoFill>
            <div className="flex items-center">
              {ribbonBottomItems.map((item, idx) => (
                <span
                  key={idx}
                  className="mx-5 inline-flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap"
                >
                  {item.icon}
                  <span>{item.text}</span>
                  <span className="ms-4 text-white/25">—</span>
                </span>
              ))}
            </div>
          </Marquee>
        </div>
      </div>

      {/* SLEEK APPLE-STYLE PAYMENT DOCK */}
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-white/80 dark:bg-white/[0.04] px-5 py-4 border border-black/[0.06] dark:border-white/[0.08] sm:flex-row">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
            <Lock className="h-3.5 w-3.5 text-[#6e6e73] dark:text-[#a1a1aa]" />
            <span>{lang === "ar" ? "طرق الدفع المعتمدة" : "Accepted Payments"}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white">
              <BinanceIcon />
              <span>Binance</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 py-1 text-[12px] font-semibold text-[#1d1d1f] dark:text-white">
              <PaymentIcon type="Paypal" format="flatRounded" width={28} />
              <span>PayPal</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white">
              <InstaPayIcon />
              <span>InstaPay</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white">
              <OrangeCashIcon />
              <span>Orange Cash</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 py-1 text-[12px] font-semibold text-[#1d1d1f] dark:text-white">
              <PaymentIcon type="Mastercard" format="flatRounded" width={28} />
              <span>Mastercard</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white">
              <ApplePayIcon />
              <span>Apple Pay</span>
            </span>
          </div>
        </div>
      </div>

      {/* CLEAN APPLE/iOS FOOTER BAR */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 border-t border-black/[0.06] dark:border-white/[0.08] mt-4">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Viagra Cheat"
              className="h-9 w-9 rounded-[10px] border border-black/10 dark:border-white/15 object-cover"
            />
            <div>
              <p className="text-[14px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
                Viagra Cheat
              </p>
              <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                {lang === "ar"
                  ? "روب رن متاح الآن • MTA & FiveM & Brawlhalla قريباً"
                  : "Rob Run Available Now • MTA, FiveM & Brawlhalla Soon"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/stats"
              className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/[0.08] px-4 py-2 text-[12px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] transition-colors hover:bg-[#ebebf0] dark:hover:bg-white/[0.14]"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>{lang === "ar" ? "الإحصائيات المباشرة" : "Live Stats"}</span>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/[0.08] px-4 py-2 text-[12px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] transition-colors hover:bg-[#ebebf0] dark:hover:bg-white/[0.14]"
            >
              <DollarSign className="h-3.5 w-3.5" />
              <span>{lang === "ar" ? "الأسعار العالمية" : "Global Pricing"}</span>
            </Link>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white px-4 py-2 text-[12px] font-semibold text-white dark:text-[#09090b] transition-transform hover:bg-black dark:hover:bg-[#e5e5ea] active:scale-[0.97]"
            >
              <DiscordGlyph className="h-3.5 w-3.5" />
              <span>discord.gg/c-h</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-6 text-[12px] text-[#86868b] dark:text-[#71717a] sm:flex-row">
          <p>© {new Date().getFullYear()} Viagra Cheat. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/privacy"
              className="hover:text-[#1d1d1f] dark:hover:text-white transition-colors underline underline-offset-4"
            >
              {lang === "ar" ? "سياسة الخصوصية والكوكيز" : "Privacy & Cookies"}
            </Link>
            <p>
              {lang === "ar"
                ? "الاشتراكات والاستفسارات عبر تذاكر الديسكورد الرسمي فقط."
                : "Subscriptions & inquiries via official Discord tickets only."}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
