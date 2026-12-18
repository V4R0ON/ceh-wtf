"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Zap,
  Gift,
  Ticket,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Maximize2,
  X,
  Layers,
  Globe2,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FeaturesExplorer } from "@/components/FeaturesExplorer";
import { InteractiveControlCenter } from "@/components/InteractiveControlCenter";
import { LiveStatsSection } from "@/components/LiveStatsSection";
import { CurrencyPricingSection } from "@/components/CurrencyPricingSection";
import { SecurityBentoAndFaq } from "@/components/SecurityBentoAndFaq";
import { PixelHandsOverlay } from "@/components/PixelHandsOverlay";
import { PixelTitle } from "@/components/PixelTitle";
import { useLanguage } from "@/context/LanguageContext";
import { CHEAT_PRODUCTS, CheatProduct, DISCORD_URL } from "@/data/cheatData";

export default function HomePage() {
  const { lang, isRtl } = useLanguage();
  const ArrowIcon = isRtl ? ChevronLeft : ChevronRight;
  const [selectedBanner, setSelectedBanner] = useState<CheatProduct | null>(null);

  const robRun = CHEAT_PRODUCTS[0];
  const upcoming = CHEAT_PRODUCTS.slice(1);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#09090b]">
      <PixelHandsOverlay />
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION — Apple Editorial White/Dark & Liquid Silver Silk */}
        <section className="relative overflow-hidden bg-white dark:bg-[#09090b] pt-14 pb-20 sm:pt-20 sm:pb-28">
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/images/bg-silk.jpg"
              alt=""
              className="h-full w-full object-cover opacity-[0.34] dark:opacity-[0.4] invert dark:invert-0 contrast-115"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/10 to-white/95 dark:from-[#09090b]/50 dark:via-transparent dark:to-[#09090b]" />
          </div>

          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
            {/* Status Pill */}
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-4 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1] backdrop-blur-md"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>
                {lang === "ar"
                  ? "Viagra Rob Run متاح الآن"
                  : "Viagra Rob Run — Available Now"}
              </span>
            </motion.div>

            {/* App Icon + Oversized Display Title */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-col items-center"
            >
              <div className="h-16 w-16 overflow-hidden rounded-[18px] border border-black/10 dark:border-white/15 bg-black shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
                <img
                  src="/logo.png"
                  alt="Viagra Cheat"
                  className="h-full w-full object-cover"
                />
              </div>

              <h1 className="mt-6 text-5xl font-semibold tracking-[-0.035em] text-[#1d1d1f] dark:text-white sm:text-7xl leading-[1.06]">
                <span className="silver-text-gradient">Viagra Cheat.</span>
                <br />
                <span className="text-[#86868b] dark:text-[#a1a1aa]">
                  {lang === "ar" ? "دقة بلا حدود." : "Precision, refined."}
                </span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1aa] sm:text-[19px]"
            >
              {lang === "ar"
                ? "شيت Rob Run متاح الآن بالكامل مع نظام حماية خاص، Device Spoofer، رادار حي، و١٣٦ سكن. وقريباً MTA و FiveM و Brawlhalla."
                : "Viagra Rob Run Cheat is live now with memory-mapped security, integrated device spoofer, live radar, and 136 skins. MTA, FiveM & Brawlhalla coming soon."}
            </motion.p>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white px-7 py-3.5 text-[15px] font-semibold text-white dark:text-[#09090b] shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition-[transform,background-color] duration-150 hover:bg-black dark:hover:bg-[#e5e5ea] active:scale-[0.97]"
              >
                <Zap className="h-4 w-4" />
                <span>
                  {lang === "ar" ? "اشترك عبر الديسكورد" : "Subscribe on Discord"}
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-80" />
              </a>

              <Link
                href="/stats"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-6 py-3.5 text-[15px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] transition-[transform,background-color] duration-150 hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] active:scale-[0.97]"
              >
                <Activity className="h-4 w-4" />
                <span>{lang === "ar" ? "الإحصائيات" : "Live Stats"}</span>
              </Link>

              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-6 py-3.5 text-[15px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] transition-[transform,background-color] duration-150 hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] active:scale-[0.97]"
              >
                <Globe2 className="h-4 w-4" />
                <span>
                  {lang === "ar" ? "الأسعار بكل الدول" : "Global Pricing"}
                </span>
                <ArrowIcon className="h-4 w-4 text-[#6e6e73] dark:text-[#a1a1aa]" />
              </Link>
            </motion.div>

            {/* Titanium Silver Bezel Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-14"
            >
              <div
                data-hand-target
                onClick={() => setSelectedBanner(robRun)}
                className="group relative mx-auto max-w-4xl cursor-pointer overflow-hidden rounded-[32px] bg-gradient-to-b from-[#e5e5ea] via-[#f5f5f7] to-[#d1d1d6] dark:from-[#2c2c2e] dark:via-[#1c1c1e] dark:to-[#111114] p-2 sm:p-3 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.18)] border border-black/10 dark:border-white/15 transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="relative overflow-hidden rounded-[22px] sm:rounded-[24px] aspect-video bg-black">
                  <img
                    src={robRun.image}
                    alt={robRun.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute bottom-4 end-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/80 dark:bg-black/70 text-[#1d1d1f] dark:text-white backdrop-blur-md shadow-sm opacity-90 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* PRODUCTS / CHEATS LINEUP — Silver Surface */}
        <section id="products" className="bg-[#f5f5f7] dark:bg-[#111114] border-y border-black/[0.06] dark:border-white/[0.08] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <PixelTitle
              pixelText="CHEAT SUITE"
              label={lang === "ar" ? "Rob Run • MTA • FiveM • Brawlhalla" : "Rob Run • MTA • FiveM • Brawlhalla"}
            />

            {/* Featured Available Product */}
            <div className="mt-10 silver-card overflow-hidden rounded-[30px] grid grid-cols-1 lg:grid-cols-12">
              <div
                onClick={() => setSelectedBanner(robRun)}
                className="group relative cursor-pointer overflow-hidden lg:col-span-7 aspect-video lg:aspect-auto bg-black"
              >
                <img
                  src={robRun.image}
                  alt={robRun.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>

              <div className="p-7 sm:p-10 lg:col-span-5 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white px-3 py-1 text-[11px] font-semibold text-white dark:text-[#09090b]">
                    <Zap className="h-3 w-3" />
                    {lang === "ar" ? robRun.badgeAr : robRun.badge}
                  </span>

                  <h3 className="mt-5 text-2xl font-semibold tracking-tight text-[#1d1d1f] dark:text-white sm:text-3xl">
                    {lang === "ar" ? robRun.nameAr : robRun.name}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1aa]">
                    {lang === "ar" ? robRun.taglineAr : robRun.tagline}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#features"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white px-5 py-2.5 text-[13px] font-semibold text-white dark:text-[#09090b] transition-transform active:scale-[0.97]"
                  >
                    <span>{lang === "ar" ? "استعرض المميزات" : "Explore Features"}</span>
                    <ArrowIcon className="h-4 w-4" />
                  </a>
                  <a
                    href="#pricing"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-5 py-2.5 text-[13px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] transition-colors hover:bg-[#ebebf0] dark:hover:bg-white/[0.14]"
                  >
                    <span>{lang === "ar" ? "الأسعار" : "Pricing"}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* 3 Upcoming Products */}
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {upcoming.map((product) => (
                <div
                  key={product.id}
                  className="silver-card group overflow-hidden rounded-[26px] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div
                    onClick={() => setSelectedBanner(product)}
                    className="relative cursor-pointer overflow-hidden aspect-video bg-black"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 start-3 inline-flex items-center gap-1 rounded-full bg-white/85 dark:bg-black/75 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#1d1d1f] dark:text-white shadow-xs">
                      <Clock className="h-3 w-3" />
                      {lang === "ar" ? product.badgeAr : product.badge}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="text-[18px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
                      {lang === "ar" ? product.nameAr : product.name}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1aa]">
                      {lang === "ar" ? product.taglineAr : product.tagline}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LIVE STATS & CHEAT STATUSES */}
        <div className="bg-white dark:bg-[#09090b] border-b border-black/[0.06] dark:border-white/[0.08]">
          <LiveStatsSection compact />
        </div>

        {/* INTERACTIVE iOS CONTROL CENTER — Obsidian Pro Contrast Band */}
        <InteractiveControlCenter />

        {/* ROB RUN FEATURES INSPECTOR (01 - 07) */}
        <div className="bg-white dark:bg-[#09090b] border-b border-black/[0.06] dark:border-white/[0.08]">
          <FeaturesExplorer />
        </div>

        {/* BOOST & GET REWARDED — Silver Canvas */}
        <section id="boost" className="bg-[#f5f5f7] dark:bg-[#111114] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div
              data-hand-target
              className="relative overflow-hidden rounded-[32px] bg-[#141416] text-white shadow-[0_24px_64px_rgba(0,0,0,0.18)] border border-white/10"
            >
              {/* Liquid Silk Wave Background */}
              <div className="pointer-events-none absolute inset-0">
                <img
                  src="/images/bg-silk.jpg"
                  alt=""
                  className="h-full w-full object-cover opacity-65 contrast-110"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#141416]/75 via-[#141416]/45 to-[#141416]/70" />
              </div>
              <div className="relative grid grid-cols-1 lg:grid-cols-12">
                <div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-white">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>BOOST & GET REWARDED</span>
                    </div>

                    <h2 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
                      {lang === "ar"
                        ? "احصل على Viagra Cheat مجاناً وخصم ٢٥٪."
                        : "Get Viagra Cheat FREE + 25% OFF."}
                    </h2>

                    <p className="mt-3 text-[15px] text-white/75">
                      {lang === "ar"
                        ? "كل اللي عليك تعمله خطوتين في سيرفر الديسكورد الرسمي:"
                        : "Two simple steps in our official Discord server:"}
                    </p>

                    <div className="mt-7 space-y-3">
                      <div className="flex items-center gap-3.5 rounded-2xl bg-white/[0.08] backdrop-blur-md p-4 border border-white/[0.1]">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#1d1d1f] font-bold text-[13px]">
                          1
                        </div>
                        <p className="text-[14px] font-medium">
                          {lang === "ar"
                            ? "اعمل 2 Server Boost للسيرفر."
                            : "Drop 2 Server Boosts on the server."}
                        </p>
                      </div>

                      <div className="flex items-center gap-3.5 rounded-2xl bg-white/[0.08] backdrop-blur-md p-4 border border-white/[0.1]">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#1d1d1f] font-bold text-[13px]">
                          2
                        </div>
                        <p className="text-[14px] font-medium">
                          {lang === "ar"
                            ? "ابعت إثبات الـ Boost في تذكرة (Ticket)."
                            : "Submit your Boost proof in a ticket."}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8">
                    <a
                      href={DISCORD_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14px] font-semibold text-[#1d1d1f] transition-transform hover:bg-[#f5f5f7] active:scale-[0.97]"
                    >
                      <Gift className="h-4 w-4" />
                      <span>
                        {lang === "ar"
                          ? "اعمل Boost واستلم مكافأتك"
                          : "Boost Server & Claim Rewards"}
                      </span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>

                <div className="bg-black/45 backdrop-blur-md p-8 sm:p-12 lg:col-span-5 flex flex-col justify-center border-t lg:border-t-0 lg:border-s border-white/10">
                  <div className="flex items-center gap-2 text-white/70 text-[12px] font-semibold uppercase tracking-wider">
                    <Gift className="h-4 w-4" />
                    <span>{lang === "ar" ? "مكافأتك الفورية" : "YOUR REWARDS"}</span>
                  </div>

                  <div className="mt-6 space-y-4">
                    <div className="rounded-2xl bg-white/[0.08] p-5 border border-white/10">
                      <p className="text-2xl font-semibold tracking-tight text-white">
                        {lang === "ar" ? "٢٤ ساعة مجاناً" : "24 Hours FREE"}
                      </p>
                      <p className="mt-1 text-[13px] text-white/70">
                        {lang === "ar"
                          ? "مفتاح Viagra Cheat لمدة يوم كامل (24 ساعة) مجانًا."
                          : "1 FREE Viagra Cheat Key (24 Hours)."}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white/[0.08] p-5 border border-white/10">
                      <p className="text-2xl font-semibold tracking-tight text-white">
                        {lang === "ar" ? "خصم ٢٥٪ إضافي" : "25% OFF"}
                      </p>
                      <p className="mt-1 text-[13px] text-white/70">
                        {lang === "ar"
                          ? "خصم إضافي 25% على أي اشتراك تختاره."
                          : "An additional 25% OFF any subscription."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-[12px] text-white/55">
                    <Ticket className="h-4 w-4" />
                    <span>discord.gg/c-h • SUBSCRIPTIONS & INQUIRIES</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING & LIVE CURRENCY CONVERTER */}
        <div className="bg-white dark:bg-[#09090b] border-t border-black/[0.06] dark:border-white/[0.08]">
          <CurrencyPricingSection compact />
        </div>

        {/* SECURITY BENTO & FAQ */}
        <div className="bg-[#f5f5f7] dark:bg-[#111114] border-t border-black/[0.06] dark:border-white/[0.08]">
          <SecurityBentoAndFaq />
        </div>
      </main>

      <Footer />

      {/* iOS Frosted Glass Banner Lightbox Modal */}
      <AnimatePresence>
        {selectedBanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedBanner(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-[28px] bg-[#1c1c1e] border border-white/15 shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#1d1d1f]">
                    {lang === "ar" ? selectedBanner.badgeAr : selectedBanner.badge}
                  </span>
                  <span className="text-[14px] font-semibold">
                    {lang === "ar" ? selectedBanner.nameAr : selectedBanner.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBanner(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <img
                  src={selectedBanner.image}
                  alt={selectedBanner.name}
                  className="h-full w-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
