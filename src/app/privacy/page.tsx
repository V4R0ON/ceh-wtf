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
    {
      nameAr: "ملفات الجلسة الأساسية",
      nameEn: "Essential session cookies",
      typeAr: "ضرورية لتسجيل الدخول وتشغيل الحساب",
      typeEn: "Required for sign-in and account functionality",
      ttl: "Session / 7d",
    },
    {
      nameAr: "ملفات التفضيلات",
      nameEn: "Preference cookies",
      typeAr: "حفظ اللغة والمظهر وتفضيلات العرض",
      typeEn: "Remember language, theme, and display preferences",
      ttl: "365d",
    },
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
              <span>{lang === "ar" ? "الخصوصية" : "Privacy"}</span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {lang === "ar" ? "سياسة الخصوصية وملفات تعريف الارتباط" : "Privacy & Cookie Policy"}
            </h1>
            <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar"
                ? "توضح هذه الصفحة كيفية تعامل Viagra Cheat مع بياناتك الشخصية وملفات تعريف الارتباط."
                : "This page explains how Viagra Cheat handles your personal data and cookies."}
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
                  ? "معلومات الحساب الأساسية عند تسجيل الدخول عبر Discord أو Google (المعرّف، البريد إن توفر، الاسم المعروض، والصورة الرمزية)."
                  : "Basic account information when signing in via Discord or Google (account ID, email when available, display name, and avatar)."}
              </li>
              <li>
                {lang === "ar"
                  ? "بيانات تقنية أساسية لإدارة الجلسة واستقرار الخدمة."
                  : "Basic technical metadata required to maintain your session and service reliability."}
              </li>
              <li>
                {lang === "ar"
                  ? "بيانات الطلبات وطريقة الدفع وحالتها. لا نحتفظ بصور إيصالات التحويل بشكل دائم بعد المراجعة المبدئية."
                  : "Order records, payment method, and status. Transfer receipt images are not retained permanently."}
              </li>
              <li>
                {lang === "ar"
                  ? "رسائل الدعم الفني والإشعارات الخاصة بطلباتك."
                  : "Support messages and notifications related to your orders."}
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
                ? "نستخدم بياناتك فقط لتشغيل حسابك ومعالجة طلباتك وتقديم الدعم الفني، ولا نبيعها لأي طرف ثالث. يمكنك تصدير بياناتك أو إنهاء جميع الجلسات أو حذف حسابك نهائياً من صفحة صندوق الوارد."
                : "We use your data solely to operate your account, process orders, and provide support. We never sell personal data. You can export your data, sign out of all devices, or permanently delete your account from your Inbox."}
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
                    <th className="px-4 py-2.5 text-start">{lang === "ar" ? "النوع" : "Category"}</th>
                    <th className="px-4 py-2.5 text-start">{lang === "ar" ? "الغرض" : "Purpose"}</th>
                    <th className="px-4 py-2.5 text-start">{lang === "ar" ? "المدة" : "TTL"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {cookiesList.map((c) => (
                    <tr key={c.nameEn}>
                      <td className="px-4 py-2.5 font-medium">{lang === "ar" ? c.nameAr : c.nameEn}</td>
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
              {lang === "ar" ? "4. مزودو الخدمة" : "4. Service Providers"}
            </p>
            <p>
              {lang === "ar"
                ? "نستعين بمزودي خدمة موثوقين لتشغيل تسجيل الدخول والاستضافة وتحديث أسعار الصرف وتسليم الطلبات، بالقدر اللازم لتقديم الخدمة فقط."
                : "We rely on trusted third-party service providers for sign-in, hosting, currency conversion, and order fulfillment, strictly as needed to deliver the service."}
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
