"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  RefreshCw,
  Globe2,
  Check,
  Sparkles,
  ChevronDown,
  DollarSign,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { DISCORD_URL, PRICING_TIERS, SPOOFER_PRICING_TIERS, SPOOFER_PERM_PRICING_TIERS } from "@/data/cheatData";
import { PixelTitle } from "@/components/PixelTitle";
import {
  COUNTRIES,
  FALLBACK_RATES,
  fetchUsdRates,
  formatConvertedPrice,
} from "@/lib/currency";

const QUICK_COUNTRY_CODES = ["EG", "US", "SA", "AE", "KW", "QA", "EU", "GB", "TR"];

interface CurrencyPricingSectionProps {
  compact?: boolean;
}

export function CurrencyPricingSection({
  compact = true,
}: CurrencyPricingSectionProps) {
  const { lang } = useLanguage();
  const { addItem } = useCart();
  const [selectedCode, setSelectedCode] = useState<string>("EG");
  const [productTab, setProductTab] = useState<"cheat" | "spoofer_temp" | "spoofer_perm">("cheat");
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [updatedAt, setUpdatedAt] = useState<string>("Loading...");
  const [isLive, setIsLive] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    fetchUsdRates().then((res) => {
      if (!active) return;
      setRates(res.rates);
      setUpdatedAt(res.updatedAt);
      setIsLive(res.isLive);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedCountry = useMemo(
    () => COUNTRIES.find((c) => c.code === selectedCode) ?? COUNTRIES[0],
    [selectedCode]
  );

  const currentRate = rates[selectedCountry.currency] ?? 1;

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PixelTitle
          pixelText="PRICING"
          label={lang === "ar" ? "الأسعار المصرية والعالمية حسب سعر الدولار اليوم" : "Egypt Special & Live Daily USD Rates"}
        />

        {/* Live Exchange Rate Pill */}
        <div className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-white/[0.08] px-4 py-2 text-[12px] font-medium text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] shadow-xs">
          <span
            className={`h-2 w-2 rounded-full ${
              loading
                ? "bg-[#86868b] animate-pulse"
                : isLive
                ? "bg-[#1d1d1f] dark:bg-white"
                : "bg-[#6e6e73]"
            }`}
          />
          <span className="tabular-nums font-semibold">
            1 USD ={" "}
            {selectedCountry.currency === "USD"
              ? "1.00 USD"
              : `${currentRate.toFixed(
                  currentRate > 100 ? 0 : 2
                )} ${selectedCountry.currency}`}
          </span>
          <span className="text-[#86868b] dark:text-[#a1a1aa]">
            ({loading ? "..." : updatedAt})
          </span>
          {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#86868b]" />}
        </div>
      </div>

      {/* Product Switcher: Viagra Cheat vs Spoofer Temp vs Spoofer Perm */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] p-1 border border-black/[0.06] dark:border-white/[0.1]">
          <button
            type="button"
            onClick={() => setProductTab("cheat")}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
              productTab === "cheat"
                ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] shadow-xs"
                : "text-[#6e6e73] dark:text-[#a1a1aa] hover:text-[#1d1d1f] dark:hover:text-white"
            }`}
          >
            Viagra Cheat — Robrun
          </button>
          <button
            type="button"
            onClick={() => setProductTab("spoofer_temp")}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
              productTab === "spoofer_temp"
                ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] shadow-xs"
                : "text-[#6e6e73] dark:text-[#a1a1aa] hover:text-[#1d1d1f] dark:hover:text-white"
            }`}
          >
            Viagra Spoofer Temp
          </button>
          <button
            type="button"
            onClick={() => setProductTab("spoofer_perm")}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
              productTab === "spoofer_perm"
                ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] shadow-xs"
                : "text-[#6e6e73] dark:text-[#a1a1aa] hover:text-[#1d1d1f] dark:hover:text-white"
            }`}
          >
            Viagra Spoofer Perm
          </button>
        </div>
        <span className="text-[12px] text-[#86868b] dark:text-[#a1a1aa]">
          {lang === "ar"
            ? "جميع الأسعار بالدولار • افتح تذكرة شراء للطلب"
            : "all prices in USD · open a purchase ticket to order"}
        </span>
      </div>

      {/* Frosted Silver Country Selector */}
      <div className="mt-4 silver-card rounded-[24px] p-2.5">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {QUICK_COUNTRY_CODES.map((code) => {
              const c = COUNTRIES.find((item) => item.code === code)!;
              const active = selectedCode === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setSelectedCode(c.code)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-[transform,background-color,color] duration-150 active:scale-[0.97] ${
                    active
                      ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] shadow-xs"
                      : "bg-[#f5f5f7] dark:bg-white/[0.06] text-[#6e6e73] dark:text-[#a1a1aa] hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] hover:text-[#1d1d1f] dark:hover:text-white"
                  }`}
                >
                  <span>{c.flag}</span>
                  <span>{lang === "ar" ? c.nameAr : c.nameEn}</span>
                </button>
              );
            })}
          </div>

          <div className="relative shrink-0">
            <select
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              aria-label="Select country"
              className="w-full lg:w-56 appearance-none rounded-full bg-[#f5f5f7] dark:bg-[#1c1c1e] px-4 py-2 pe-9 text-[13px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1] focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 cursor-pointer"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-white dark:bg-[#1c1c1e]">
                  {c.flag} {lang === "ar" ? c.nameAr : c.nameEn} ({c.currency})
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e73] dark:text-[#a1a1aa]" />
          </div>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(productTab === "cheat"
          ? PRICING_TIERS
          : productTab === "spoofer_temp"
          ? SPOOFER_PRICING_TIERS
          : SPOOFER_PERM_PRICING_TIERS
        ).map((tier) => {
          const converted = formatConvertedPrice(
            tier.usd,
            selectedCountry.currency,
            currentRate
          );
          const isFeatured = Boolean(tier.popular);

          return (
            <div
              key={tier.id}
              data-hand-target
              className={`relative flex flex-col justify-between rounded-[26px] p-5 transition-transform duration-200 hover:-translate-y-0.5 ${
                isFeatured
                  ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] shadow-[0_20px_48px_rgba(0,0,0,0.16)] border border-black dark:border-white"
                  : "silver-card text-[#1d1d1f] dark:text-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold">
                    {lang === "ar" ? tier.labelAr : tier.labelEn}
                  </span>
                  {(tier.tagEn || tier.tagAr) && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isFeatured
                          ? "bg-white dark:bg-[#09090b] text-[#1d1d1f] dark:text-white"
                          : "bg-[#f5f5f7] dark:bg-white/[0.1] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1]"
                      }`}
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      {lang === "ar" ? tier.tagAr : tier.tagEn}
                    </span>
                  )}
                </div>

                {/* Main Price */}
                <div className="mt-5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold tracking-tight tabular-nums">
                      {selectedCountry.currency === "USD"
                        ? `$${tier.usd.toFixed(2)}`
                        : converted}
                    </span>
                    {selectedCountry.currency !== "USD" && (
                      <span
                        className={`text-[13px] font-semibold ${
                          isFeatured
                            ? "text-white/70 dark:text-black/60"
                            : "text-[#6e6e73] dark:text-[#a1a1aa]"
                        }`}
                      >
                        {selectedCountry.currency}
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1 text-[12px] tabular-nums ${
                      isFeatured
                        ? "text-white/55 dark:text-black/55"
                        : "text-[#86868b] dark:text-[#a1a1aa]"
                    }`}
                  >
                    ${tier.usd.toFixed(2)} USD
                  </p>
                </div>

                <ul className="mt-5 space-y-2 border-t border-current/10 pt-4 text-[12px]">
                  <li className="flex items-center gap-2">
                    <KeyRound
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isFeatured
                          ? "text-white dark:text-[#09090b]"
                          : "text-[#1d1d1f] dark:text-white"
                      }`}
                    />
                    <span
                      className={
                        isFeatured
                          ? "text-white/85 dark:text-black/80"
                          : "text-[#6e6e73] dark:text-[#a1a1aa]"
                      }
                    >
                      {lang === "ar" ? "وصول فوري للمفتاح" : "Instant Key Delivery"}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isFeatured
                          ? "text-white dark:text-[#09090b]"
                          : "text-[#1d1d1f] dark:text-white"
                      }`}
                    />
                    <span
                      className={
                        isFeatured
                          ? "text-white/85 dark:text-black/80"
                          : "text-[#6e6e73] dark:text-[#a1a1aa]"
                      }
                    >
                      {tier.id === "30d" || tier.id === "lifetime"
                        ? lang === "ar"
                          ? "متوفر معه سبوفر خاص"
                          : "Dedicated Private Spoofer"
                        : lang === "ar"
                        ? "دعم فني ٢٤/٧"
                        : "24/7 Ticket Support"}
                    </span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  addItem({
                    id: `${productTab}-${tier.id}`,
                    productName:
                      productTab === "cheat"
                        ? "Viagra Cheat — Robrun"
                        : productTab === "spoofer_temp"
                        ? "Viagra Spoofer Temp"
                        : "Viagra Spoofer Perm",
                    tierLabelEn: tier.labelEn,
                    tierLabelAr: tier.labelAr,
                    usd: tier.usd,
                  })
                }
                className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-semibold transition-[transform,background-color] duration-150 active:scale-[0.97] ${
                  isFeatured
                    ? "bg-white dark:bg-[#09090b] text-[#1d1d1f] dark:text-white hover:bg-[#f5f5f7] dark:hover:bg-[#1c1c1e]"
                    : "bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white hover:bg-[#ebebf0] dark:hover:bg-white/[0.14]"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span>{lang === "ar" ? "أضف للسلة" : "Add to Cart"}</span>
              </button>
            </div>
          );
        })}
      </div>

      {compact && (
        <div className="mt-8 silver-card flex flex-col items-center justify-between gap-4 rounded-[24px] p-5 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.08]">
              <Globe2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                {lang === "ar"
                  ? "مقارنة الأسعار لكل الدول في جدول واحد"
                  : "Compare prices across 28+ countries at once"}
              </p>
              <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                {lang === "ar"
                  ? "جدول محدث تلقائياً بسعر صرف الدولار اليوم."
                  : "Live USD exchange rate table updated daily."}
              </p>
            </div>
          </div>
          <Link
            href="/pricing"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white px-5 py-2.5 text-[13px] font-semibold text-white dark:text-[#09090b] transition-[transform,background-color] duration-150 hover:bg-black dark:hover:bg-[#e5e5ea] active:scale-[0.97]"
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>
              {lang === "ar" ? "صفحة الأسعار العالمية" : "Open Global Pricing"}
            </span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </section>
  );
}
