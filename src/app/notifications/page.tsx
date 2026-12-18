"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Inbox, KeyRound, ExternalLink, Bell } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { csrfFetch } from "@/lib/csrfClient";

interface NotificationItem {
  id: number;
  title: string;
  body: string;
  order_id: number | null;
  created_at: string;
}

interface OrderSummary {
  id: number;
  order_token: string;
  payment_method: string;
  total_usd: number;
  status: string;
  delivered_key: string | null;
  created_at: string;
}

export default function NotificationsPage() {
  const { lang } = useLanguage();
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notifications", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setNotifs(d.notifications || []);
        setOrders(d.orders || []);
        csrfFetch("/api/notifications", { method: "POST" }).catch(() => {});
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7] dark:bg-[#09090b]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 space-y-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b]">
            <Inbox className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[#1d1d1f] dark:text-white">
              {lang === "ar" ? "صندوق الوارد والإشعارات" : "Inbox & Notifications"}
            </h1>
            <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar" ? "الأكواد المسلمة وتحديثات الطلبات" : "Delivered keys and order updates"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="silver-card rounded-[24px] p-8 text-center text-[#6e6e73]">
            ...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Notifications */}
            <div className="silver-card rounded-[26px] p-6 lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 mb-2 text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                <Bell className="h-4 w-4" />
                <span>{lang === "ar" ? "الإشعارات" : "Notifications"}</span>
              </div>
              {notifs.length === 0 ? (
                <p className="text-[13px] text-[#86868b] py-6 text-center">
                  {lang === "ar" ? "لا توجد إشعارات بعد" : "No notifications yet"}
                </p>
              ) : (
                notifs.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] p-4 border border-black/[0.05] dark:border-white/[0.08]"
                  >
                    <p className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                      {n.title}
                    </p>
                    <p className="mt-1 text-[13px] text-[#6e6e73] dark:text-[#a1a1aa] break-all">
                      {n.body}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Orders */}
            <div className="silver-card rounded-[26px] p-6 lg:col-span-5 space-y-3">
              <div className="flex items-center gap-2 mb-2 text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                <KeyRound className="h-4 w-4" />
                <span>{lang === "ar" ? "سجل الطلبات" : "Order History"}</span>
              </div>
              {orders.length === 0 ? (
                <p className="text-[13px] text-[#86868b] py-6 text-center">
                  {lang === "ar" ? "لا توجد طلبات" : "No orders"}
                </p>
              ) : (
                orders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] p-4 border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
                        #{o.id} • ${Number(o.total_usd).toFixed(2)}
                      </p>
                      <p className="text-[11px] text-[#6e6e73] dark:text-[#a1a1aa]">
                        {o.status}
                      </p>
                    </div>
                    <Link
                      href={`/pay/${o.order_token}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-white/[0.08] px-3 py-1.5 text-[11px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1]"
                    >
                      <span>{lang === "ar" ? "فتح" : "Open"}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
