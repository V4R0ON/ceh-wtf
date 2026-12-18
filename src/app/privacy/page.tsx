"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Cookie, Lock, UserCheck, ArrowLeft, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";

export default function PrivacyPolicyPage() {
  const { lang, isRtl } = useLanguage();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const cookiesList = [
    { name: "viagra_session", typeAr: "ضروري (مصادقة)", typeEn: "Necessary (Auth)", ttl: "7d" },
    { name: "viagra_csrf", typeAr: "ضروري (حماية CSRF)", typeEn: "Necessary (CSRF)", ttl: "30m" },
    { name: "viagra_oauth_state / viagra_oauth_pkce", typeAr: "ضروري (أمان OAuth2/PKCE)", typeEn: "Necessary (OAuth2/PKCE)", ttl: "10m" },
    { name: "viagra_lang", typeAr: "تفضيلات اللغة", typeEn: "Language preference", ttl: "365d" },
    { name: "viagra_theme", typeAr: "تفضيلات المظهر", typeEn: "Theme preference", ttl: "365d" },
    { name: "viagra_menu_c1 / c2 / grad", typeAr: "تفضيلات ألوان المعاينة", typeEn: "Preview UI theme colors", ttl: "365d" },
    { name: "viagra_cookie_notice", typeAr: "حفظ إغلاق إشعار الكوكيز", typeEn: "Cookie notice acknowledgment", ttl: "365d" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7] dark:bg-[#09090b]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/[0.08] px-3.5 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1]"
        >
          <BackIcon className="h-3.5 w-3.5" />
          <span>{lang === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
        </Link>

        <div className="silver-card rounded-[28px] p-6 sm:p-10 space-y-8 text-[#1d1d1f] dark:text-white">
          <div className="space-y-2 border-b border-black/[0.06] dark:border-white/[0.08] pb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-3 py-1 text-[11px] font-semibold text-[#6e6e73] dark:text-[#a1a1aa]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>GDPR &amp; PDPL</span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {lang === "ar" ? "سياسة الخصوصية وملفات تعريف الارتباط" : "Privacy & Cookie Policy"}
            </h1>
            <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar"
                ? "تنطبق على موقع Viagra Cheat (ceh.wtf) بما يتوافق مع GDPR ومبادئ أنظمة حماية البيانات الشخصية."
                : "Applies to Viagra Cheat (ceh.wtf) in alignment with GDPR and Personal Data Protection standards."}
            </p>
          </div>

          <section className="space-y-2">
            <h2 className="flex items-center gap-2 text-[17px] font-semibold">
              <Lock className="h-4 w-4" />
              <span>{lang === "ar" ? "1. البيانات التي نجمعها" : "1. Data We Collect"}</span>
            </h2>
            <ul className="list-disc ps-5 space-y-1.5 text-[14px] text-[#424245] dark:text-[#d4d4d8]">
              <li>
                {lang === "ar"
                  ? "بيانات الحساب عبر OAuth2 الرسمي (Discord أو Google): المعرّف الثابت، البريد الموثّق إن توفر، الاسم المعروض، والصورة الرمزية."
                  : "Account data via official OAuth2 (Discord or Google): immutable provider ID, verified email when provided, display name, and avatar URL."}
              </li>
              <li>
                {lang === "ar"
                  ? "بيانات الجلسة والأمان: عنوان IP، نوع المتصفح (User-Agent)، وبصمة تقنية مشفرة (SHA-256) لحماية الحساب، وتُحفظ تجزئة رمز الجلسة فقط."
                  : "Session & security metadata: IP address, User-Agent, SHA-256 device fingerprint, and hashed session tokens only."}
              </li>
              <li>
                {lang === "ar"
                  ? "بيانات الطلبات وإثباتات الدفع: تفاصيل الباقات والمبلغ وطريقة الدفع وحالة الطلب. لا نحتفظ بصور إيصالات التحويل بشكل دائم؛ يُحفظ فقط SHA-256 لمنع التكرار."
                  : "Order & payment records: plan items, total USD, payment method, and status. Transfer screenshot images are not stored permanently — only a SHA-256 hash is kept to prevent reuse."}
              </li>
              <li>
                {lang === "ar"
                  ? "محادثات الدعم والإشعارات المرتبطة بالطلبات."
                  : "Order support chat messages and account inbox notifications."}
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="flex items-center gap-2 text-[17px] font-semibold">
              <UserCheck className="h-4 w-4" />
              <span>{lang === "ar" ? "2. كيفية الاستخدام وحقوقك" : "2. Usage & Your Rights"}</span>
            </h2>
            <p className="text-[14px] leading-relaxed text-[#424245] dark:text-[#d4d4d8]">
              {lang === "ar"
                ? "نستخدم البيانات لتقديم الخدمة وتوثيق الدخول ومعالجة الطلبات ومنع الاحتيال والروبوتات (عبر Cloudflare Turnstile) ولا نبيع بياناتك لأي طرف ثالث. يحق لك وفق GDPR ونظام حماية البيانات الشخصية طلب الوصول لبياناتك أو تصحيحها أو حذفها أو نقلها أو الاعتراض على المعالجة. يمكنك تصدير بياناتك أو حذف حسابك ذاتياً وإنهاء كل الجلسات من صفحة صندوق الوارد (/notifications)."
                : "We process data strictly to operate authentication, fulfill orders, prevent fraud and bots (via Cloudflare Turnstile), and deliver support. We never sell personal data. Under GDPR and PDPL, you can export your data, revoke all sessions, or permanently delete your account directly from your Inbox (/notifications)."}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-[17px] font-semibold">
              <Cookie className="h-4 w-4" />
              <span>{lang === "ar" ? "3. سياسة الكوكيز" : "3. Cookie Policy"}</span>
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-black/[0.06] dark:border-white/[0.08]">
              <table className="w-full text-start text-[13px]">
                <thead className="bg-[#f5f5f7] dark:bg-white/[0.05] text-[#6e6e73] dark:text-[#a1a1aa]">
                  <tr>
                    <th className="px-4 py-2.5 text-start">{lang === "ar" ? "الاسم" : "Name"}</th>
                    <th className="px-4 py-2.5 text-start">{lang === "ar" ? "الغرض" : "Purpose"}</th>
                    <th className="px-4 py-2.5 text-start">{lang === "ar" ? "المدة" : "TTL"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {cookiesList.map((c) => (
                    <tr key={c.name}>
                      <td className="px-4 py-2.5 font-mono text-[12px]">{c.name}</td>
                      <td className="px-4 py-2.5">{lang === "ar" ? c.typeAr : c.typeEn}</td>
                      <td className="px-4 py-2.5 tabular-nums">{c.ttl}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-1.5 text-[13px] text-[#6e6e73] dark:text-[#a1a1aa] border-t border-black/[0.06] dark:border-white/[0.08] pt-5">
            <p className="font-semibold text-[#1d1d1f] dark:text-white">
              {lang === "ar" ? "4. مزودو الخدمة والأطراف الثالثة" : "4. Third-Party Processors"}
            </p>
            <p>
              Discord OAuth2 • Google OAuth2 • Cloudflare (CDN / WAF / Turnstile) • Vercel Hosting • MySQL Database Host • open.er-api.com (Exchange Rates) • License Delivery API.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
