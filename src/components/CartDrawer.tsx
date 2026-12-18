"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Plus, Minus, ShoppingBag, CreditCard, Globe2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { csrfFetch } from "@/lib/csrfClient";

export function CartDrawer() {
  const { items, isOpen, setIsOpen, removeItem, updateQty, clearCart, totalUsd } = useCart();
  const { lang } = useLanguage();
  const router = useRouter();
  const [loadingMethod, setLoadingMethod] = useState<"egypt" | "g2a" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const turnstileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen || items.length === 0) {
      setTurnstileToken("");
      return;
    }

    const siteKey =
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAG2d7iJk5-Nr56Bd";

    const renderWidget = () => {
      const ts = (window as unknown as {
        turnstile?: {
          render: (el: HTMLElement, opts: Record<string, unknown>) => string;
          remove: (id: string) => void;
        };
      }).turnstile;
      if (!ts || !turnstileRef.current) return;
      turnstileRef.current.innerHTML = "";
      ts.render(turnstileRef.current, {
        sitekey: siteKey,
        theme: "auto",
        callback: (token: string) => setTurnstileToken(token),
        "expired-callback": () => setTurnstileToken(""),
      });
    };

    if (!(window as unknown as { turnstile?: unknown }).turnstile) {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    } else {
      setTimeout(renderWidget, 80);
    }
  }, [isOpen, items.length]);

  const handleCheckout = async (paymentMethod: "egypt" | "g2a") => {
    if (!turnstileToken) {
      setError(
        lang === "ar"
          ? "يرجى إتمام التحقق الأمني (Turnstile) أولاً"
          : "Please complete the Turnstile security check first"
      );
      return;
    }
    setLoadingMethod(paymentMethod);
    setError(null);
    try {
      const res = await csrfFetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentMethod,
          items,
          turnstileToken,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTurnstileToken("");
        const ts = (window as unknown as { turnstile?: { reset: () => void } }).turnstile;
        ts?.reset?.();
        setError(
          res.status === 401
            ? lang === "ar"
              ? "يرجى تسجيل الدخول أولاً لإتمام الشراء"
              : "Please sign in first to checkout"
            : data.error || `Error (${res.status})`
        );
      } else if (typeof data?.payUrl === "string" && data.payUrl.startsWith("/pay/")) {
        setIsOpen(false);
        router.push(data.payUrl);
      } else {
        setError(lang === "ar" ? "استجابة غير متوقعة من الخادم" : "Unexpected server response");
      }
    } catch {
      setError(lang === "ar" ? "حدث خطأ في الاتصال" : "Connection error");
    } finally {
      setLoadingMethod(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="silver-card w-full max-w-3xl overflow-hidden rounded-[26px] border border-black/[0.08] dark:border-white/[0.12] bg-white dark:bg-[#111114] shadow-2xl"
          >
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
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-6">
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
                        <span className="min-w-6 text-center text-[13px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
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

              {items.length > 0 && (
                <div className="mt-4 flex justify-center">
                  <div ref={turnstileRef} />
                </div>
              )}

              {error && (
                <p className="mt-4 text-center text-[13px] font-medium text-rose-500">
                  {error}
                </p>
              )}
            </div>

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

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="rounded-xl bg-white dark:bg-white/[0.08] px-3.5 py-2.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1]"
                  >
                    {lang === "ar" ? "إفراغ" : "Clear"}
                  </button>

                  <button
                    type="button"
                    disabled={loadingMethod !== null}
                    onClick={() => handleCheckout("egypt")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d1d1f] dark:bg-white px-4 py-2.5 text-[12px] font-semibold text-white dark:text-[#09090b] disabled:opacity-60"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>
                      {loadingMethod === "egypt"
                        ? "..."
                        : lang === "ar"
                        ? "دفع مصري"
                        : "Egypt Pay"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={loadingMethod !== null}
                    onClick={() => handleCheckout("g2a")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d1d1f] dark:bg-white px-4 py-2.5 text-[12px] font-semibold text-white dark:text-[#09090b] disabled:opacity-60"
                  >
                    <Globe2 className="h-3.5 w-3.5" />
                    <span>
                      {loadingMethod === "g2a"
                        ? "..."
                        : lang === "ar"
                        ? "دفع خارجي (G2A)"
                        : "Global (G2A)"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
