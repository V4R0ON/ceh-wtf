"use client";

import React, { useEffect, useState } from "react";
import { Shield, KeyRound, Star, Bell, Send, XCircle, Users, MessageSquare } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { csrfFetch } from "@/lib/csrfClient";

interface AdminUser {
  id: number;
  provider: string;
  account_identifier: string;
  display_name: string;
  avatar_url: string;
  role: string;
}

interface AdminOrder {
  id: number;
  user_id?: number;
  payment_method: string;
  total_usd?: number;
  status: string;
  display_name: string;
  avatar_url: string;
  account_identifier?: string;
  g2a_code?: string;
  delivered_key?: string;
}

interface AdminMsg {
  id: number;
  order_id: number;
  sender_role: string;
  message: string;
}

export default function AdminPanelPage() {
  const { lang } = useLanguage();
  const [role, setRole] = useState<string | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [messages, setMessages] = useState<AdminMsg[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [chatText, setChatText] = useState("");
  const [notifText, setNotifText] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const loadData = async (orderIdToLoad?: number) => {
    const res = await fetch("/api/admin", { cache: "no-store" });
    if (!res.ok) {
      setRole("forbidden");
      return;
    }
    const d = await res.json();
    setRole(d.role);
    setUsers(d.users || []);
    setOrders(d.orders || []);
    if (orderIdToLoad) {
      const mRes = await fetch(`/api/admin?orderId=${orderIdToLoad}`, { cache: "no-store" });
      if (mRes.ok) {
        const md = await mRes.json();
        setMessages(md.messages || []);
        return;
      }
    }
    setMessages(d.messages || []);
  };

  const selectOrder = async (order: AdminOrder) => {
    setSelectedOrder(order);
    const mRes = await fetch(`/api/admin?orderId=${order.id}`, { cache: "no-store" });
    if (mRes.ok) {
      const md = await mRes.json();
      setMessages(md.messages || []);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const postAction = async (payload: Record<string, unknown>, msg: string) => {
    const res = await csrfFetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    setToast(res.ok ? msg : d.error || "Error");
    setTimeout(() => setToast(null), 2500);
    await loadData(selectedOrder?.id);
    return d;
  };

  if (role === "forbidden") {
    return (
      <div className="min-h-screen flex flex-col bg-[#f5f5f7] dark:bg-[#09090b]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="silver-card rounded-[26px] p-10 text-center max-w-md">
            <Shield className="mx-auto h-10 w-10 text-rose-500 mb-3" />
            <h1 className="text-xl font-semibold text-[#1d1d1f] dark:text-white">
              Access Denied
            </h1>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const orderMsgs = selectedOrder
    ? messages.filter((m) => m.order_id === selectedOrder.id)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7] dark:bg-[#09090b]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-[#1d1d1f] dark:text-white">
                {lang === "ar" ? "لوحة التحكم" : "Admin Control Panel"}
              </h1>
              <p className="text-[12px] uppercase tracking-wider text-[#6e6e73] dark:text-[#a1a1aa]">
                Role: {role || "..."}
              </p>
            </div>
          </div>
          {toast && (
            <span className="rounded-full bg-emerald-500 px-4 py-1.5 text-[12px] font-semibold text-white">
              {toast}
            </span>
          )}
        </div>

        {/* Orders & Chat */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="silver-card rounded-[26px] p-5 lg:col-span-5 space-y-2.5 max-h-[540px] overflow-y-auto">
            <div className="flex items-center gap-2 mb-2 text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
              <MessageSquare className="h-4 w-4" />
              <span>{lang === "ar" ? "الطلبات والشات" : "Orders & Chats"}</span>
            </div>
            {orders.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => selectOrder(o)}
                className={`w-full flex items-center justify-between rounded-2xl p-3.5 text-start border transition-all ${
                  selectedOrder?.id === o.id
                    ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b] border-transparent"
                    : "bg-[#f5f5f7] dark:bg-white/[0.05] text-[#1d1d1f] dark:text-white border-black/[0.05] dark:border-white/[0.08]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {o.avatar_url && (
                    <img src={o.avatar_url} alt="" className="h-8 w-8 rounded-full" />
                  )}
                  <div>
                    <p className="text-[13px] font-semibold">
                      #{o.id} • {o.display_name}
                    </p>
                    <p className="text-[11px] opacity-70">
                      {o.payment_method.toUpperCase()} • {o.status}
                    </p>
                  </div>
                </div>
                {o.total_usd !== undefined && (
                  <span className="text-[12px] font-bold tabular-nums">
                    ${Number(o.total_usd).toFixed(2)}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="silver-card rounded-[26px] p-6 lg:col-span-7 flex flex-col justify-between min-h-[420px]">
            {!selectedOrder ? (
              <div className="flex-1 flex items-center justify-center text-[#86868b] text-[14px]">
                {lang === "ar" ? "اختر طلباً لعرض التفاصيل والشات" : "Select an order"}
              </div>
            ) : (
              <>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] dark:border-white/[0.08] pb-4">
                    <div>
                      <h2 className="text-[16px] font-semibold text-[#1d1d1f] dark:text-white">
                        #{selectedOrder.id} — {selectedOrder.display_name}
                      </h2>
                      {selectedOrder.g2a_code && (
                        <p className="text-[12px] text-emerald-500 font-mono">
                          G2A: {selectedOrder.g2a_code}
                        </p>
                      )}
                      {selectedOrder.delivered_key && (
                        <p className="text-[12px] text-sky-500 font-mono">
                          Key: {selectedOrder.delivered_key}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(role === "owner" || role === "head_admin") && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              postAction(
                                {
                                  action: "generate_key",
                                  orderId: selectedOrder.id,
                                },
                                "Key generated & sent to user Inbox!"
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>{lang === "ar" ? "إعطاء كود" : "Generate Key"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              postAction(
                                { action: "rate_order", orderId: selectedOrder.id, rating: 5 },
                                "Rated 5★"
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 text-[11px] font-semibold text-white"
                          >
                            <Star className="h-3.5 w-3.5" />
                            <span>{lang === "ar" ? "تقييم" : "Rate"}</span>
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          postAction(
                            { action: "close_chat", orderId: selectedOrder.id },
                            "Chat closed"
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-[11px] font-semibold text-white"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>{lang === "ar" ? "إغلاق الشات" : "Close"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="my-4 space-y-2 max-h-52 overflow-y-auto">
                    {orderMsgs.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-xl px-4 py-2 text-[13px] ${
                          m.sender_role === "user"
                            ? "bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white me-8"
                            : "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#09090b] ms-8"
                        }`}
                      >
                        <span className="text-[10px] opacity-60 block">{m.sender_role}</span>
                        {m.message}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder={lang === "ar" ? "رد في الشات..." : "Reply in chat..."}
                      className="flex-1 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] px-4 py-2 text-[13px] text-[#1d1d1f] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!chatText.trim()) return;
                        await postAction(
                          { action: "reply_chat", orderId: selectedOrder.id, message: chatText },
                          "Sent"
                        );
                        setChatText("");
                      }}
                      className="rounded-xl bg-[#1d1d1f] dark:bg-white px-4 py-2 text-[12px] font-semibold text-white dark:text-[#09090b]"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>

                  {(role === "owner" || role === "head_admin") && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={notifText}
                        onChange={(e) => setNotifText(e.target.value)}
                        placeholder={lang === "ar" ? "إرسال إشعار لصندوق الوارد..." : "Send inbox notification..."}
                        className="flex-1 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] px-4 py-2 text-[13px] text-[#1d1d1f] dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!notifText.trim()) return;
                          await postAction(
                            {
                              action: "send_notification",
                              targetUserId: selectedOrder.user_id,
                              orderId: selectedOrder.id,
                              body: notifText,
                            },
                            "Notification sent"
                          );
                          setNotifText("");
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#1d1d1f] dark:bg-white px-4 py-2 text-[12px] font-semibold text-white dark:text-[#09090b]"
                      >
                        <Bell className="h-3.5 w-3.5" />
                        <span>{lang === "ar" ? "إشعار" : "Notify"}</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Owner-Only User Role Management */}
        {role === "owner" && (
          <div className="silver-card rounded-[26px] p-6">
            <div className="flex items-center gap-2 mb-4 text-[15px] font-semibold text-[#1d1d1f] dark:text-white">
              <Users className="h-4 w-4" />
              <span>{lang === "ar" ? "إدارة الحسابات والصلاحيات" : "Users & Role Permissions"}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-[13px]">
                <thead>
                  <tr className="border-b border-black/[0.06] dark:border-white/[0.08] text-[#6e6e73]">
                    <th className="py-2 text-start">User</th>
                    <th className="py-2 text-start">Provider</th>
                    <th className="py-2 text-start">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 font-medium text-[#1d1d1f] dark:text-white">
                        {u.display_name} ({u.account_identifier})
                      </td>
                      <td className="py-3 text-[#6e6e73]">{u.provider}</td>
                      <td className="py-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            postAction(
                              { action: "set_role", targetUserId: u.id, role: e.target.value },
                              "Role updated"
                            )
                          }
                          className="rounded-lg bg-[#f5f5f7] dark:bg-[#1c1c1e] px-2.5 py-1 text-[12px] text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1]"
                        >
                          <option value="user">user</option>
                          <option value="support">support</option>
                          <option value="head_admin">head_admin</option>
                          <option value="owner">owner</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
