"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { getCookie, setCookie } from "@/lib/cookies";
import { useLanguage } from "@/context/LanguageContext";

const COOKIE_NOTICE_KEY = "viagra_cookie_notice";

export function CookieNotice() {
  const { lang } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getCookie(COOKIE_NOTICE_KEY)) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const accept = () => {
    setCookie(COOKIE_NOTICE_KEY, "accepted", 365);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie Notice"
      className="fixed bottom-4 inset-x-4 z-40 mx-auto max-w-2xl rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/95 dark:bg-[#141417]/95 px-4 py-3 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 text-[12px] text-[#424245] dark:text-[#d4d4d8]">
        <Cookie className="h-4 w-4 shrink-0 mt-0.5 text-[#1d1d1f] dark:text-white" />
        <p>
          {lang === "ar"
            ? "نستخدم ملفات تعريف الارتباط الضرورية للأمان وتسجيل الدخول وتفضيلات اللغة والمظهر فقط. "
            : "We use necessary cookies for security/sign-in and preference cookies for language and theme only. "}
          <Link
            href="/privacy"
            className="font-semibold text-[#1d1d1f] dark:text-white underline underline-offset-2"
          >
            {lang === "ar" ? "سياسة الخصوصية والكوكيز" : "Privacy & Cookies"}
          </Link>
        </p>
      </div>
      <button
        type="button"
        onClick={accept}
        className="shrink-0 rounded-full bg-[#1d1d1f] dark:bg-white px-4 py-1.5 text-[12px] font-semibold text-white dark:text-[#09090b]"
      >
        {lang === "ar" ? "موافق" : "Got it"}
      </button>
    </div>
  );
}
