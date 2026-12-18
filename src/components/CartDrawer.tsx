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
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-white dark:bg-[#111114] border-s border-black/[0.08] dark:border-white/[0.1] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#1d1d1f] dark:text-white" />
                <h2 className="text-[16px] font-semibold text-[#1d1d1f] dark:text-white">
                  {lang === "ar" ? "سلة المشتريات" : "Shopping Cart"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-[#86868b]">
                  <ShoppingBag className="h-10 w-10 mb-3 opacity-40" />
                  <p className="text-[14px] font-medium">
                    {lang === "ar" ? "السلة فارغة حالياً" : "Your cart is empty"}
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="silver-card flex items-center justify-between gap-3 rounded-2xl p-4"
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

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-[13px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white"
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
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] p-6 space-y-4">
                <div className="flex items-center justify-between text-[15px] font-semibold text-[#1d1d1f] dark:text-white">
                  <span>{lang === "ar" ? "الإجمالي" : "Total"}</span>
                  <span className="tabular-nums">${totalUsd.toFixed(2)} USD</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-4 py-3 text-[13px] font-semibold text-[#1d1d1f] dark:text-white"
                  >
                    {lang === "ar" ? "إفراغ" : "Clear"}
                  </button>
                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white py-3 text-[13px] font-semibold text-white dark:text-[#09090b]"
                  >
                    <span>
                      {lang === "ar" ? "إتمام الشراء عبر تذكرة" : "Checkout via Ticket"}
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
