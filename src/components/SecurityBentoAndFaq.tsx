"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu,
  ShieldAlert,
  Lock,
  ChevronDown,
  Save,
  HelpCircle,
  Shield,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { PixelTitle } from "@/components/PixelTitle";

const FAQS = [
  {
    qAr: "كيف أشتري اشتراك Viagra Rob Run Cheat؟",
    qEn: "How do I purchase a Viagra Rob Run Cheat subscription?",
    aAr: "اختر الباقة المناسبة من قسم الأسعار واضغط على (شراء عبر تذكرة) للدخول لسيرفر الديسكورد الرسمي discord.gg/c-h وفتح تذكرة شراء.",
    aEn: "Pick your preferred tier in the Pricing section and click 'Buy via Ticket' to join our official Discord (discord.gg/c-h) and open a purchase ticket.",
  },
  {
    qAr: "كيف أحصل على مفتاح ٢٤ ساعة مجاناً وخصم ٢٥٪؟",
    qEn: "How do I claim the free 24-hour key and 25% discount?",
    aAr: "اعمل 2 Server Boost لسيرفر الديسكورد الرسمي، ثم افتح تذكرة وأرسل إثبات الـ Boost لتحصل فوراً على مفتاح يوم كامل مجاناً وخصم 25% على أي اشتراك.",
    aEn: "Drop 2 Server Boosts on our Discord server, then submit proof in a support ticket to receive 1 FREE 24-hour key plus 25% OFF any subscription.",
  },
  {
    qAr: "هل السعر يتحدث يومياً لباقي الدول؟",
    qEn: "Are international prices updated daily?",
    aAr: "نعم، صفحة الأسعار العالمية تسحب سعر الدولار الأمريكي اليومي وتحسب السعر بعملة دولتك تلقائياً، بينما مصر لها أسعار ثابتة ومخفضة بالجنيه المصري.",
    aEn: "Yes, our Global Pricing page fetches today's live USD exchange rate for 28+ countries, while Egypt enjoys special fixed EGP pricing.",
  },
  {
    qAr: "هل الشيت يدعم إخفاء التصوير والبث؟",
    qEn: "Does the cheat support stream-proof mode and safe unload?",
    aAr: "نعم، قسم 07 (SETTINGS & PRIVACY) يحتوي على Stream Display Settings لإخفاء القائمة أثناء البث، بالإضافة إلى Save/Load Config و Safe Unload.",
    aEn: "Yes! Section 07 (Settings & Privacy) includes Stream Display Settings, Load/Save Config, Custom Colors, and Safe Unload.",
  },
];

export function SecurityBentoAndFaq() {
  const { lang } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* ARCHITECTURE BENTO GRID */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-10">
          <PixelTitle
            pixelText="SECURITY"
            label={lang === "ar" ? "الحماية والخصوصية" : "Memory-Mapped & Stream-Proof"}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="silver-card rounded-[26px] p-7 md:col-span-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b]">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-[19px] font-semibold text-[#1d1d1f] dark:text-white">
              {lang === "ar"
                ? "تنفيذ Memory-Mapped وفحص سلامة البيئة"
                : "Memory-Mapped Execution & Integrity Check"}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar"
                ? "لانشر خاص يتحقق من سلامة البيئة قبل التشغيل، مع نظام ترخيص خاص (Private License System) وحفظ وتبديل تلقائي للمفاتيح."
                : "Our private launcher runs an Environment Integrity Check before injection, paired with a Private License System and Auto-Save & Switch Key."}
            </p>
          </div>

          <div className="silver-card rounded-[26px] p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.08]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-[18px] font-semibold text-[#1d1d1f] dark:text-white">
              {lang === "ar" ? "Device Spoofer مدمج" : "Integrated Device Spoofer"}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar"
                ? "سبوفر مدمج وإدارة كاملة للأجهزة لحماية جهازك دون الحاجة لبرامج خارجية."
                : "Built-in hardware spoofing and device management right inside the launcher."}
            </p>
          </div>

          <div className="silver-card rounded-[26px] p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.08]">
              <Save className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-[18px] font-semibold text-[#1d1d1f] dark:text-white">
              {lang === "ar" ? "حفظ الإعدادات (Configs)" : "Load / Save Configs"}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar"
                ? "احفظ إعدادات الألوان والتصويب والفيجوالز واسترجعها بضغطة زر."
                : "Save your custom colors, aim settings, and visuals and reload them instantly."}
            </p>
          </div>

          <div className="silver-card rounded-[26px] p-7 md:col-span-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b]">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-[19px] font-semibold text-[#1d1d1f] dark:text-white">
              {lang === "ar"
                ? "خصوصية البث وإغلاق آمن (Safe Unload)"
                : "Stream Display Privacy & Safe Unload"}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar"
                ? "أدوات كاملة للتحكم في ظهور الشيت على البث المباشر مع إمكانية الإغلاق الآمن في أي لحظة دون التأثير على اللعبة."
                : "Full Stream Display Settings to keep your visuals private, plus instant Safe Unload whenever you want."}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ SECTION (iOS Inset Grouped Accordion) */}
      <section className="mx-auto max-w-4xl px-4 pb-24 sm:px-6">
        <div className="flex items-center gap-2.5 mb-6">
          <HelpCircle className="h-5 w-5 text-[#1d1d1f] dark:text-white" />
          <h2 className="text-2xl font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
            {lang === "ar" ? "الأسئلة الشائعة" : "Questions & Answers"}
          </h2>
        </div>

        <div className="silver-card divide-y divide-black/[0.06] dark:divide-white/[0.06] overflow-hidden rounded-[24px]">
          {FAQS.map((item, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={index}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-start transition-colors hover:bg-[#f5f5f7]/70 dark:hover:bg-white/[0.04]"
                >
                  <span className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white">
                    {lang === "ar" ? item.qAr : item.qEn}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#86868b] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#1d1d1f] dark:text-white" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1aa]">
                        {lang === "ar" ? item.aAr : item.aEn}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
