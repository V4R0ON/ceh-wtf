"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowUpRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { DISCORD_URL } from "@/data/cheatData";

export function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQty, clearCart, totalUsd } = useCart();
  const { lang } = useLanguage();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="silver-card w-full max-w-3xl overflow-hidden rounded-[26px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#111114] shadow-2xl"
          >
            {/* Banner Header */}
            <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f5f5f7] dark:bg-white/[0.08] border border-black/[0.06] dark:border-white/[0.1]">
                  <ShoppingBag className="h-4 w-4 text-[#1d1d1f] dark:text-white" />
                </div>
                <h2 className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white select-none">
                  {lang === "ar" ? "سلة المشتريات" : "Shopping Cart"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white hover:bg-[#e5e5ea] dark:hover:bg-white/[0.14]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Items Grid */}
            <div className="max-h-[55vh] overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-[#86868b]">
                  <ShoppingBag className="h-10 w-10 mb-3 opacity-40" />
                  <p className="text-[14px] font-medium select-none">
                    {lang === "ar" ? "السلة فارغة حالياً" : "Your cart is empty"}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] p-4 border border-black/[0.05] dark:border-white/[0.08]"
                    >
                      <div>
                        <p className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
                          {item.productName}
                        </p>
                        <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                          {lang === "ar" ? item.tierLabelAr : item.tierLabelEn} • $
                          {item.usd.toFixed(2)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 select-none">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center text-[13px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="ms-1 text-[#86868b] hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Wide Banner Footer */}
            {items.length > 0 && (
              <div className="flex flex-col gap-4 border-t border-black/[0.06] dark:border-white/[0.08] bg-[#f5f5f7]/60 dark:bg-white/[0.03] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="text-[13px] font-medium text-[#6e6e73] dark:text-[#a1a1aa]">
                    {lang === "ar" ? "الإجمالي:" : "Total:"}
                  </span>
                  <span className="text-xl font-bold tabular-nums text-[#1d1d1f] dark:text-white">
                    ${totalUsd.toFixed(2)} USD
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="rounded-xl bg-white dark:bg-white/[0.08] px-4 py-2.5 text-[13px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1]"
                  >
                    {lang === "ar" ? "إفراغ السلة" : "Clear"}
                  </button>
                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1d1d1f] dark:bg-white px-6 py-2.5 text-[13px] font-semibold text-white dark:text-[#09090b] shadow-sm"
                  >
                    <span>
                      {lang === "ar" ? "إتمام الشراء عبر تذكرة" : "Checkout via Ticket"}
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
