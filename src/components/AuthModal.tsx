"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lock, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function DiscordOfficialIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  );
}

function GoogleOfficialIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { lang } = useLanguage();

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
            className="silver-card relative w-full max-w-sm overflow-hidden rounded-[28px] p-6 sm:p-7"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Viagra" className="h-9 w-9 rounded-xl border border-black/10 dark:border-white/15" />
                <div>
                  <h3 className="text-[16px] font-semibold text-[#1d1d1f] dark:text-white">
                    {lang === "ar" ? "تسجيل الدخول" : "Sign In"}
                  </h3>
                  <p className="text-[11px] text-[#6e6e73] dark:text-[#a1a1aa] flex items-center gap-1">
                    <Lock className="h-3 w-3" />
                    {lang === "ar" ? "متابعة آمنة بحسابك" : "Continue with your account"}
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

            <div className="space-y-3">
              {/* Official Discord OAuth Button */}
              <a
                href="/api/auth/oauth/discord"
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#5865F2] px-4 py-3.5 text-[14px] font-semibold text-white shadow-sm transition-transform hover:brightness-105 active:scale-[0.98]"
              >
                <DiscordOfficialIcon />
                <span>
                  {lang === "ar" ? "المتابعة باستخدام Discord" : "Continue with Discord"}
                </span>
              </a>

              {/* Official Google OAuth Button */}
              <a
                href="/api/auth/oauth/google"
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-white dark:bg-[#1c1c1e] px-4 py-3.5 text-[14px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.1] dark:border-white/[0.12] shadow-sm transition-transform hover:bg-[#f5f5f7] dark:hover:bg-[#2c2c2e] active:scale-[0.98]"
              >
                <GoogleOfficialIcon />
                <span>
                  {lang === "ar" ? "المتابعة باستخدام Google" : "Continue with Google"}
                </span>
              </a>
            </div>

            <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#86868b] dark:text-[#a1a1aa]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>
                {lang === "ar"
                  ? "اختر Discord أو Google للمتابعة"
                  : "Sign in using Discord or Google"}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
