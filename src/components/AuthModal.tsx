"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, Lock, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { lang } = useLanguage();
  const [provider, setProvider] = useState<"discord" | "gmail" | null>(null);
  const [identifier, setIdentifier] = useState("");
  const [csrfToken, setCsrfToken] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successUser, setSuccessUser] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    fetch("/api/auth/csrf")
      .then((r) => r.json())
      .then((d) => setCsrfToken(d.csrfToken || ""))
      .catch(() => {});
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provider) return;
    setLoading(true);
    setError(null);

    try {
      const nav = navigator as Navigator & {
        connection?: { effectiveType?: string; downlink?: number };
      };
      const networkInfo = nav.connection
        ? `${nav.connection.effectiveType || "unknown"} / ${nav.connection.downlink || 0}Mbps`
        : "Standard";
      const screenInfo = `${window.screen.width}x${window.screen.height}`;

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({
          provider,
          identifier,
          networkInfo,
          screenInfo,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
      } else {
        setSuccessUser(data.user.identifier);
      }
    } catch {
      setError(lang === "ar" ? "تعذر الاتصال بالسيرفر" : "Connection error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            onClick={(e) => e.stopPropagation()}
            className="silver-card relative w-full max-w-md overflow-hidden rounded-[28px] p-6 sm:p-7"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <img src="/logo.png" alt="Viagra" className="h-8 w-8 rounded-lg" />
                <div>
                  <h3 className="text-[16px] font-semibold text-[#1d1d1f] dark:text-white">
                    {lang === "ar" ? "تسجيل الدخول الآمن" : "Secure Sign In"}
                  </h3>
                  <p className="text-[11px] text-[#6e6e73] dark:text-[#a1a1aa] flex items-center gap-1">
                    <Lock className="h-3 w-3" />
                    CSRF + HttpOnly Protected
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {successUser ? (
              <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.06] p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500 mb-3" />
                <p className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white">
                  {lang === "ar" ? "تم تسجيل الدخول بنجاح" : "Signed in successfully"}
                </p>
                <p className="mt-1 text-[13px] text-[#6e6e73] dark:text-[#a1a1aa]">
                  {successUser}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <button
                    type="button"
                    onClick={() => setProvider("discord")}
                    className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-[13px] font-semibold transition-all ${
                      provider === "discord"
                        ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] border-transparent"
                        : "bg-[#f5f5f7] dark:bg-white/[0.06] text-[#1d1d1f] dark:text-white border-black/[0.06] dark:border-white/[0.1]"
                    }`}
                  >
                    Discord
                  </button>
                  <button
                    type="button"
                    onClick={() => setProvider("gmail")}
                    className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-[13px] font-semibold transition-all ${
                      provider === "gmail"
                        ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] border-transparent"
                        : "bg-[#f5f5f7] dark:bg-white/[0.06] text-[#1d1d1f] dark:text-white border-black/[0.06] dark:border-white/[0.1]"
                    }`}
                  >
                    Gmail
                  </button>
                </div>

                {provider && (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[12px] font-medium text-[#6e6e73] dark:text-[#a1a1aa] mb-1.5">
                        {provider === "discord"
                          ? lang === "ar"
                            ? "اسم مستخدم ديسكورد أو الـ ID"
                            : "Discord Username or ID"
                          : lang === "ar"
                          ? "البريد الإلكتروني (Gmail)"
                          : "Gmail Address"}
                      </label>
                      <input
                        type={provider === "gmail" ? "email" : "text"}
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={
                          provider === "discord" ? "username#0000" : "name@gmail.com"
                        }
                        className="w-full rounded-xl bg-[#f5f5f7] dark:bg-[#09090b] px-4 py-2.5 text-[13px] text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] focus:outline-none"
                      />
                    </div>

                    {error && (
                      <p className="text-[12px] font-medium text-rose-500">{error}</p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1d1d1f] dark:bg-white py-3 text-[13px] font-semibold text-white dark:text-[#09090b] disabled:opacity-60"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>
                        {loading
                          ? lang === "ar"
                            ? "جاري التحقق..."
                            : "Verifying..."
                          : lang === "ar"
                          ? "تسجيل الدخول"
                          : "Continue"}
                      </span>
                    </button>
                  </form>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
