"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Crosshair,
  Eye,
  Radar,
  Camera,
  Palette,
  SlidersHorizontal,
  Check,
  LayoutGrid,
  Cpu,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ROB_RUN_FEATURES } from "@/data/cheatData";
import { PixelTitle } from "@/components/PixelTitle";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  launcher: <ShieldCheck className="h-4 w-4" />,
  aim: <Crosshair className="h-4 w-4" />,
  visuals: <Eye className="h-4 w-4" />,
  world: <Radar className="h-4 w-4" />,
  camera: <Camera className="h-4 w-4" />,
  skins: <Palette className="h-4 w-4" />,
  settings: <SlidersHorizontal className="h-4 w-4" />,
};

export function FeaturesExplorer() {
  const { lang } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>(ROB_RUN_FEATURES[0].id);
  const [showAllMode, setShowAllMode] = useState<boolean>(false);

  const activeCategory =
    ROB_RUN_FEATURES.find((f) => f.id === selectedId) ?? ROB_RUN_FEATURES[0];

  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PixelTitle
          pixelText="ROB RUN 01—07"
          label={lang === "ar" ? "جميع الأقسام والمميزات" : "All 7 Core Modules"}
        />

        <button
          type="button"
          onClick={() => setShowAllMode(!showAllMode)}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-4 py-2 text-[13px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] transition-[transform,background-color] duration-150 hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] active:scale-[0.97]"
        >
          <LayoutGrid className="h-3.5 w-3.5 text-[#6e6e73] dark:text-[#a1a1aa]" />
          <span>
            {showAllMode
              ? lang === "ar"
                ? "عرض تفاعلي (Inspector)"
                : "Inspector View"
              : lang === "ar"
              ? "عرض كل الأقسام دفعة واحدة"
              : "View All 7 Modules"}
          </span>
        </button>
      </div>

      {!showAllMode ? (
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Sidebar */}
          <div className="silver-card rounded-[28px] p-2.5 lg:col-span-5">
            <div className="flex flex-col gap-1">
              {ROB_RUN_FEATURES.map((cat) => {
                const isSelected = cat.id === selectedId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedId(cat.id)}
                    className={`relative flex items-center justify-between gap-3 rounded-[20px] px-4 py-3.5 text-start transition-colors duration-150 ${
                      isSelected
                        ? "text-[#1d1d1f] dark:text-white"
                        : "text-[#6e6e73] dark:text-[#a1a1aa] hover:text-[#1d1d1f] dark:hover:text-white"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="inspector-active"
                        transition={{ type: "spring", stiffness: 460, damping: 36 }}
                        className="absolute inset-0 -z-0 rounded-[20px] bg-[#f5f5f7] dark:bg-white/[0.09] border border-black/[0.06] dark:border-white/[0.1] shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
                      />
                    )}

                    <div className="relative z-10 flex items-center gap-3.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isSelected
                            ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.06] text-[#6e6e73] dark:text-[#a1a1aa]"
                        }`}
                      >
                        {CATEGORY_ICONS[cat.id]}
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold tracking-wider text-[#86868b] dark:text-[#71717a] tabular-nums">
                          {cat.number}
                        </p>
                        <p className="text-[14px] font-semibold leading-tight">
                          {lang === "ar" ? cat.titleAr : cat.title}
                        </p>
                      </div>
                    </div>

                    <span className="relative z-10 rounded-full bg-white dark:bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-semibold text-[#6e6e73] dark:text-[#a1a1aa] border border-black/[0.06] dark:border-white/[0.08] tabular-nums">
                      {cat.items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detail Panel */}
          <div className="silver-card rounded-[28px] p-7 sm:p-9 lg:col-span-7 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-center justify-between gap-4 border-b border-black/[0.06] dark:border-white/[0.08] pb-6">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] shadow-sm">
                      {CATEGORY_ICONS[activeCategory.id]}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-[#86868b] dark:text-[#a1a1aa]">
                        MODULE {activeCategory.number}
                      </span>
                      <h3 className="text-xl font-semibold tracking-tight text-[#1d1d1f] dark:text-white sm:text-2xl">
                        {activeCategory.title}
                      </h3>
                    </div>
                  </div>

                  {activeCategory.highlight && (
                    <span className="rounded-full bg-[#1d1d1f] dark:bg-white px-3 py-1 text-[11px] font-semibold text-white dark:text-[#09090b]">
                      136 Items
                    </span>
                  )}
                </div>

                <p className="mt-5 text-[15px] text-[#6e6e73] dark:text-[#a1a1aa]">
                  {lang === "ar"
                    ? activeCategory.subtitleAr
                    : activeCategory.subtitle}
                </p>

                <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {activeCategory.items.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] px-4 py-3.5 border border-black/[0.04] dark:border-white/[0.06]"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white dark:bg-white/15 text-[#1d1d1f] dark:text-white shadow-xs border border-black/[0.06] dark:border-white/10">
                        <Check className="h-3 w-3" />
                      </span>
                      <span className="text-[13px] font-medium text-[#1d1d1f] dark:text-white">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-between border-t border-black/[0.06] dark:border-white/[0.08] pt-5 text-[12px] text-[#86868b] dark:text-[#71717a]">
              <span>Viagra Rob Run Cheat</span>
              <span>
                {lang === "ar"
                  ? `${activeCategory.items.length} ميزة مدمجة`
                  : `${activeCategory.items.length} Integrated Capabilities`}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {ROB_RUN_FEATURES.map((cat) => (
            <div
              key={cat.id}
              className="silver-card rounded-[24px] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b]">
                    {CATEGORY_ICONS[cat.id]}
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#86868b] dark:text-[#a1a1aa]">
                      {cat.number}
                    </span>
                    <h3 className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                      {cat.title}
                    </h3>
                  </div>
                </div>

                <ul className="mt-4 divide-y divide-black/[0.05] dark:divide-white/[0.06] rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] px-3.5 py-1">
                  {cat.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center justify-between py-2.5 text-[13px] font-medium text-[#1d1d1f] dark:text-white"
                    >
                      <span>{item}</span>
                      <Check className="h-3.5 w-3.5 text-[#86868b] dark:text-[#a1a1aa]" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
