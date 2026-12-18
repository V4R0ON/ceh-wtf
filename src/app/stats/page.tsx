"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Globe2,
  Shield,
  Zap,
  Server,
  ArrowUpRight,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LiveStatsSection } from "@/components/LiveStatsSection";
import { PixelHandsOverlay } from "@/components/PixelHandsOverlay";
import { useLanguage } from "@/context/LanguageContext";
import { DISCORD_URL } from "@/data/cheatData";

export default function StatsPage() {
  const { lang, isRtl } = useLanguage();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const regions = [
    { nameAr: "مصر (Egypt)", nameEn: "Egypt", pct: 46, flag: "🇪🇬" },
    { nameAr: "السعودية والخليج", nameEn: "Saudi & GCC", pct: 28, flag: "🇸🇦" },
    { nameAr: "أوروبا", nameEn: "Europe", pct: 16, flag: "🇪🇺" },
    { nameAr: "أمريكا ودول أخرى", nameEn: "Americas & Global", pct: 10, flag: "🇺🇸" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7] dark:bg-[#09090b]">
      <PixelHandsOverlay />
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="relative overflow-hidden border-b border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#111114]">
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/images/bg-silk.jpg"
              alt=""
              className="h-full w-full object-cover opacity-[0.22] dark:opacity-[0.25] invert dark:invert-0"
            />
          </div>
          <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-3.5 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1] hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] transition-colors"
            >
              <BackIcon className="h-3.5 w-3.5" />
              <span>{lang === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
            </Link>

            <h1 className="mt-5 text-3xl font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-white sm:text-5xl">
              {lang === "ar"
                ? "لوحة الإحصائيات وحالات الشيتات"
                : "Telemetry & Cheat Statuses"}
            </h1>
            <p className="mt-2 max-w-2xl text-[15px] text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar"
                ? "إحصائيات مباشرة للمتصلين، المشترين، اللاعبين النشطين حالياً، وحالة التحديثات والأمان لكل شيت."
                : "Live telemetry for connected users, subscribers, active players, and real-time security status."}
            </p>
          </div>
        </section>

        <LiveStatsSection compact={false} />

        {/* Regional Distribution & Infrastructure */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Active Regions */}
            <div className="silver-card rounded-[26px] p-7 lg:col-span-7">
              <div className="flex items-center gap-2.5 mb-6">
                <Globe2 className="h-5 w-5 text-[#1d1d1f] dark:text-white" />
                <h2 className="text-[18px] font-semibold text-[#1d1d1f] dark:text-white">
                  {lang === "ar" ? "توزيع اللاعبين حسب المناطق" : "Active Player Regions"}
                </h2>
              </div>

              <div className="space-y-4">
                {regions.map((r) => (
                  <div key={r.nameEn}>
                    <div className="flex items-center justify-between text-[13px] font-medium mb-1.5">
                      <span className="flex items-center gap-2 text-[#1d1d1f] dark:text-white">
                        <span>{r.flag}</span>
                        <span>{lang === "ar" ? r.nameAr : r.nameEn}</span>
                      </span>
                      <span className="tabular-nums font-semibold text-[#6e6e73] dark:text-[#a1a1aa]">
                        {r.pct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#f5f5f7] dark:bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-[#1d1d1f] dark:bg-white transition-all duration-500"
                        style={{ width: `${r.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Server & Security Health */}
            <div className="silver-card rounded-[26px] p-7 lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-5">
                  <Server className="h-5 w-5 text-[#1d1d1f] dark:text-white" />
                  <h2 className="text-[18px] font-semibold text-[#1d1d1f] dark:text-white">
                    {lang === "ar" ? "صحة السيرفر والحماية" : "Infrastructure Health"}
                  </h2>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.06] px-4 py-3">
                    <span className="flex items-center gap-2 text-[13px] font-medium text-[#1d1d1f] dark:text-white">
                      <Shield className="h-4 w-4" />
                      {lang === "ar" ? "نظام التراخيص" : "License Auth Server"}
                    </span>
                    <span className="text-[12px] font-semibold text-[#1d1d1f] dark:text-white">
                      100% Online
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.06] px-4 py-3">
                    <span className="flex items-center gap-2 text-[13px] font-medium text-[#1d1d1f] dark:text-white">
                      <Zap className="h-4 w-4" />
                      {lang === "ar" ? "زمن الاستجابة" : "Loader Latency"}
                    </span>
                    <span className="text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                      18 ms
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white py-3 text-[13px] font-semibold text-white dark:text-[#09090b] transition-transform active:scale-[0.97]"
              >
                <span>
                  {lang === "ar" ? "متابعة التحديثات في الديسكورد" : "Live Updates on Discord"}
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
