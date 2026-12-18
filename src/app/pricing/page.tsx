"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  Globe2,
  ArrowUpRight,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurrencyPricingSection } from "@/components/CurrencyPricingSection";
import { PixelHandsOverlay } from "@/components/PixelHandsOverlay";
import { useLanguage } from "@/context/LanguageContext";
import { DISCORD_URL, PRICING_TIERS } from "@/data/cheatData";
import {
  COUNTRIES,
  FALLBACK_RATES,
  fetchUsdRates,
  formatConvertedPrice,
} from "@/lib/currency";

export default function GlobalPricingPage() {
  const { lang, isRtl } = useLanguage();
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [updatedAt, setUpdatedAt] = useState<string>("Loading...");
  const [isLive, setIsLive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [regionFilter, setRegionFilter] = useState<"all" | "arab" | "global">("all");

  const loadRates = async () => {
    setLoading(true);
    const res = await fetchUsdRates();
    setRates(res.rates);
    setUpdatedAt(res.updatedAt);
    setIsLive(res.isLive);
    setLoading(false);
  };

  useEffect(() => {
    loadRates();
  }, []);

  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter((c) => {
      if (regionFilter !== "all" && c.region !== regionFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        c.nameEn.toLowerCase().includes(q) ||
        c.nameAr.includes(search.trim()) ||
        c.currency.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
      );
    });
  }, [search, regionFilter]);

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7] dark:bg-[#09090b]">
      <PixelHandsOverlay />
      <Navbar />

      <main className="flex-1">
        {/* Top Header */}
        <section className="relative overflow-hidden border-b border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#111114]">
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/images/bg-silk.jpg"
              alt=""
              className="h-full w-full object-cover opacity-[0.28] dark:opacity-[0.3] invert dark:invert-0 contrast-110"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-white/90 dark:from-[#111114]/40 dark:to-[#111114]" />
          </div>
          <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-3.5 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1] hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] transition-colors"
            >
              <BackIcon className="h-3.5 w-3.5" />
              <span>{lang === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
            </Link>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-white sm:text-5xl">
                  {lang === "ar"
                    ? "أسعار Viagra Cheat بكل الدول"
                    : "Global Multi-Currency Pricing"}
                </h1>
                <p className="mt-2 max-w-2xl text-[15px] text-[#6e6e73] dark:text-[#a1a1aa]">
                  {lang === "ar"
                    ? "يتم تحديث الأسعار تلقائياً يومياً حسب سعر صرف الدولار الأمريكي مقابل عملة كل دولة، مع تثبيت الأسعار المصرية الخاصة."
                    : "Prices are automatically calculated from today's live USD exchange rate for every country, alongside fixed Egyptian pricing."}
                </p>
              </div>

              <button
                type="button"
                onClick={loadRates}
                disabled={loading}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1d1d1f] dark:bg-white px-4 py-2.5 text-[13px] font-semibold text-white dark:text-[#09090b] transition-transform hover:bg-black dark:hover:bg-[#e5e5ea] active:scale-[0.97] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                <span>
                  {loading
                    ? lang === "ar"
                      ? "جاري التحديث..."
                      : "Updating..."
                    : lang === "ar"
                    ? "تحديث سعر الدولار"
                    : "Refresh Live Rates"}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Interactive Selector Section */}
        <CurrencyPricingSection compact={false} />

        {/* Full Global Comparison Table */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="silver-card overflow-hidden rounded-[28px]">
            {/* Table Toolbar */}
            <div className="flex flex-col gap-4 border-b border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1c1c1e]/60 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.08]">
                  <Globe2 className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-[16px] font-semibold text-[#1d1d1f] dark:text-white">
                    {lang === "ar"
                      ? "جدول الأسعار لجميع الدول"
                      : "All Countries Price Matrix"}
                  </h2>
                  <p className="text-[12px] text-[#86868b] dark:text-[#a1a1aa]">
                    {isLive
                      ? lang === "ar"
                        ? `أسعار الصرف محدثة: ${updatedAt}`
                        : `Live USD rates updated: ${updatedAt}`
                      : lang === "ar"
                      ? "أسعار الصرف المرجعية اليوم"
                      : "Reference daily USD rates"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {/* Region Pills */}
                <div className="flex items-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] p-1 border border-black/[0.05] dark:border-white/[0.08]">
                  {(
                    [
                      { id: "all", ar: "الكل", en: "All" },
                      { id: "arab", ar: "الدول العربية", en: "Arab" },
                      { id: "global", ar: "عالمي", en: "Global" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRegionFilter(tab.id)}
                      className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                        regionFilter === tab.id
                          ? "bg-white dark:bg-white text-[#1d1d1f] dark:text-[#09090b] shadow-xs"
                          : "text-[#6e6e73] dark:text-[#a1a1aa] hover:text-[#1d1d1f] dark:hover:text-white"
                      }`}
                    >
                      {lang === "ar" ? tab.ar : tab.en}
                    </button>
                  ))}
                </div>

                {/* iOS Search Input */}
                <div className="relative">
                  <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86868b]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={
                      lang === "ar" ? "ابحث عن دولة أو عملة..." : "Search country or currency..."
                    }
                    className="w-full sm:w-56 rounded-full bg-[#f5f5f7] dark:bg-[#09090b] py-2 ps-9 pe-4 text-[13px] text-[#1d1d1f] dark:text-white placeholder:text-[#86868b] border border-black/[0.06] dark:border-white/[0.1] focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20"
                  />
                </div>
              </div>
            </div>

            {/* Responsive Table */}
            <div className="overflow-x-auto bg-white dark:bg-[#111114]/80">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-black/[0.06] dark:border-white/[0.08] bg-[#f5f5f7]/70 dark:bg-white/[0.04] text-[12px] font-semibold uppercase tracking-wider text-[#6e6e73] dark:text-[#a1a1aa]">
                    <th className="px-5 py-3.5 text-start">
                      {lang === "ar" ? "الدولة / العملة" : "Country / Currency"}
                    </th>
                    <th className="px-4 py-3.5 text-start">
                      {lang === "ar" ? "سعر الدولار" : "1 USD Rate"}
                    </th>
                    {PRICING_TIERS.map((t) => (
                      <th key={t.id} className="px-4 py-3.5 text-start">
                        {lang === "ar" ? t.labelAr : t.labelEn}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06] text-[13px]">
                  {filteredCountries.map((country) => {
                    const rate = rates[country.currency] ?? 1;
                    const isEgypt = country.code === "EG";

                    return (
                      <tr
                        key={country.code}
                        className={`transition-colors hover:bg-[#f5f5f7]/70 dark:hover:bg-white/[0.04] ${
                          isEgypt ? "bg-[#f5f5f7]/50 dark:bg-white/[0.05] font-semibold" : ""
                        }`}
                      >
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl leading-none">{country.flag}</span>
                            <div>
                              <p className="font-semibold text-[#1d1d1f] dark:text-white">
                                {lang === "ar" ? country.nameAr : country.nameEn}
                                {isEgypt && (
                                  <span className="ms-2 rounded-full bg-[#1d1d1f] dark:bg-white px-2 py-0.5 text-[10px] font-bold text-white dark:text-[#09090b]">
                                    {lang === "ar" ? "سعر خاص" : "Special"}
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#86868b] dark:text-[#a1a1aa]">
                                {country.currency}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap tabular-nums text-[#6e6e73] dark:text-[#a1a1aa]">
                          {country.currency === "USD"
                            ? "1.00 USD"
                            : `${rate.toFixed(rate > 100 ? 0 : 2)} ${
                                country.currency
                              }`}
                        </td>

                        {PRICING_TIERS.map((tier) => (
                          <td
                            key={tier.id}
                            className="px-4 py-4 whitespace-nowrap tabular-nums text-[#1d1d1f] dark:text-white font-semibold"
                          >
                            {isEgypt ? (
                              <span>
                                {tier.egpFixed.toLocaleString("en-US")}{" "}
                                <span className="text-[11px] font-normal text-[#6e6e73] dark:text-[#a1a1aa]">
                                  {lang === "ar" ? "ج.م" : "EGP"}
                                </span>
                              </span>
                            ) : country.currency === "USD" ? (
                              <span>${tier.usd.toFixed(2)}</span>
                            ) : (
                              <span>
                                {formatConvertedPrice(
                                  tier.usd,
                                  country.currency,
                                  rate
                                )}{" "}
                                <span className="text-[11px] font-normal text-[#6e6e73] dark:text-[#a1a1aa]">
                                  {country.currency}
                                </span>
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}

                  {filteredCountries.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-12 text-center text-[14px] text-[#86868b]"
                      >
                        {lang === "ar"
                          ? "لم يتم العثور على دولة مطابقة للبحث."
                          : "No matching country found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom CTA */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#f5f5f7]/60 dark:bg-white/[0.03] px-6 py-4 sm:flex-row">
              <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                {lang === "ar"
                  ? "للاشتراك أو الاستفسار عن أي باقة، افتح تذكرة في سيرفر الديسكورد."
                  : "To subscribe or inquire about any plan, open a ticket in our Discord server."}
              </p>
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white px-5 py-2 text-[13px] font-semibold text-white dark:text-[#09090b] transition-transform hover:bg-black dark:hover:bg-[#e5e5ea] active:scale-[0.97]"
              >
                <span>discord.gg/c-h</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
