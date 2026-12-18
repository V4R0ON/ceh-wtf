"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Inbox,
  Send,
  ExternalLink,
  Copy,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { csrfFetch, getCsrfToken } from "@/lib/csrfClient";

const G2A_PLAN_URLS: Record<string, string> = {
  "cheat-1d": "https://www.g2a.com/binance-gift-card-5-usdt-key-i10000301475014",
  "cheat-7d": "https://www.g2a.com/binance-gift-card-20-usdt-key-i10000301475012",
  "cheat-30d": "https://www.g2a.com/binance-gift-card-30-usdt-key-i10000301475007",
  "cheat-lifetime": "https://www.g2a.com/binance-gift-card-p10000301475",
  "spoofer_temp-1d": "https://www.g2a.com/binance-gift-card-5-usdt-key-i10000301475014",
  "spoofer_temp-7d": "https://www.g2a.com/binance-gift-card-20-usdt-key-i10000301475012",
  "spoofer_temp-30d": "https://www.g2a.com/binance-gift-card-p10000301475",
  "spoofer_temp-lifetime": "https://www.g2a.com/binance-gift-card-100-usdt-key-i10000301475001",
  "spoofer_perm-1d": "https://www.g2a.com/binance-gift-card-10-usdt-key-i10000301475008",
  "spoofer_perm-7d": "https://www.g2a.com/binance-gift-card-30-usdt-key-i10000301475007",
  "spoofer_perm-30d": "https://www.g2a.com/binance-gift-card-60-usdt-key-i10000301475064",
  "spoofer_perm-lifetime": "https://www.g2a.com/binance-gift-card-200-usdt-key-i10000301475004",
};

interface OrderData {
  id: number;
  payment_method: "egypt" | "g2a";
  items_json: string;
  total_usd: number;
  status: string;
  delivered_key: string | null;
}

interface OrderMessage {
  id: number;
  sender_role: string;
  message: string;
  created_at: string;
}

export default function PayOrderPage() {
  const { token } = useParams<{ token: string }>();
  const { lang } = useLanguage();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [messages, setMessages] = useState<OrderMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [copied, setCopied] = useState(false);

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${token}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found");
      } else {
        setOrder(data.order);
        setMessages(data.messages || []);
      }
    } catch {
      setError("Connection error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [token]);

  // Ephemeral link: expire if user leaves page while still pending_upload
  useEffect(() => {
    if (!order || order.status !== "pending_upload") return;
    let cachedCsrf = "";
    getCsrfToken()
      .then((t) => {
        cachedCsrf = t;
      })
      .catch(() => {});

    const handleUnload = () => {
      if (!cachedCsrf) return;
      navigator.sendBeacon(
        `/api/orders/${token}`,
        new Blob([JSON.stringify({ action: "expire", csrfToken: cachedCsrf })], {
          type: "application/json",
        })
      );
    };
    window.addEventListener("pagehide", handleUnload);
    return () => window.removeEventListener("pagehide", handleUnload);
  }, [order, token]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3_100_000) {
      setError(
        lang === "ar"
          ? "حجم الصورة يتجاوز الحد المسموح (3 ميجابايت)."
          : "Screenshot exceeds the maximum allowed size (3 MB)."
      );
      return;
    }
    setUploading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await csrfFetch(`/api/orders/${token}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "upload_proof",
            imageBase64: reader.result,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Upload failed");
        } else {
          await fetchOrder();
        }
      } catch {
        setError("Upload error");
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const res = await csrfFetch(`/api/orders/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_message",
        message: chatInput,
        isG2aCode: order?.payment_method === "g2a",
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to send message");
      return;
    }
    setChatInput("");
    fetchOrder();
  };

  let parsedItems: { id: string; productName: string; quantity: number; usd: number }[] = [];
  if (order?.items_json) {
    try {
      const parsed = JSON.parse(order.items_json);
      if (Array.isArray(parsed)) parsedItems = parsed;
    } catch {
      parsedItems = [];
    }
  }
  const firstG2aUrl = parsedItems[0] ? G2A_PLAN_URLS[parsedItems[0].id] || "https://www.g2a.com/binance-gift-card-p10000301475" : "https://www.g2a.com/binance-gift-card-p10000301475";

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f7] dark:bg-[#09090b]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        {loading ? (
          <div className="silver-card rounded-[26px] p-10 text-center text-[#6e6e73]">
            {lang === "ar" ? "جاري التحقق من رابط الدفع..." : "Verifying secure payment link..."}
          </div>
        ) : !order ? (
          <div className="silver-card rounded-[26px] p-10 text-center text-rose-500">
            {error || "Order not found"}
          </div>
        ) : order.status === "expired" ? (
          <div className="silver-card rounded-[26px] p-10 text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-amber-500 mb-3" />
            <h1 className="text-xl font-semibold text-[#1d1d1f] dark:text-white">
              {lang === "ar" ? "انتهت صلاحية رابط الدفع" : "Payment Link Expired"}
            </h1>
            <p className="mt-2 text-[14px] text-[#6e6e73] dark:text-[#a1a1aa]">
              {lang === "ar"
                ? "تم تعطيل هذا الرابط المؤقت لأنك غادرت الصفحة قبل إتمام الدفع."
                : "This ephemeral link was disabled because you left before completing payment."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Invoice / Order Summary */}
            <div className="silver-card rounded-[26px] p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] pb-4">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                  <h1 className="text-[18px] font-semibold text-[#1d1d1f] dark:text-white">
                    {lang === "ar" ? `فاتورة طلب #${order.id}` : `Order Invoice #${order.id}`}
                  </h1>
                </div>
                <span className="rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-3 py-1 text-[11px] font-semibold text-[#1d1d1f] dark:text-white">
                  ${Number(order.total_usd).toFixed(2)} USD
                </span>
              </div>

              {order.payment_method === "egypt" && order.status === "pending_upload" && (
                <div className="mt-6 space-y-5">
                  <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] p-5 border border-black/[0.06] dark:border-white/[0.08]">
                    <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                      {lang === "ar"
                        ? "حوّل المبلغ عبر InstaPay أو محفظة إلكترونية إلى الرقم التالي:"
                        : "Transfer via InstaPay or Wallet to:"}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-2xl font-bold tracking-wider text-[#1d1d1f] dark:text-white tabular-nums">
                        01274824608
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText("01274824608");
                          setCopied(true);
                          setTimeout(() => setCopied(false), 1500);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-white/[0.08] px-3 py-1.5 text-[12px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>{copied ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                  </div>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-black/15 dark:border-white/20 p-8 text-center hover:bg-[#f5f5f7]/60 dark:hover:bg-white/[0.03]">
                    <Upload className="h-8 w-8 text-[#6e6e73] mb-2" />
                    <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                      {uploading
                        ? lang === "ar"
                          ? "جاري فحص الصورة..."
                          : "Verifying screenshot..."
                        : lang === "ar"
                        ? "ارفع سكرين شوت التحويل للتحقق التلقائي"
                        : "Upload transfer screenshot for verification"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>

                  {error && (
                    <p className="text-[13px] font-medium text-rose-500 text-center">
                      {error}
                    </p>
                  )}
                </div>
              )}

              {(order.status === "pending_review" || order.status === "completed") && (
                <div className="mt-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-6 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                  <h2 className="text-[16px] font-semibold text-[#1d1d1f] dark:text-white">
                    {order.delivered_key
                      ? lang === "ar"
                        ? "تم تسليم الكود!"
                        : "Key Delivered!"
                      : lang === "ar"
                      ? "تم القبول المبدئي للدفع"
                      : "Payment Preliminarily Accepted"}
                  </h2>
                  <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1aa]">
                    {order.delivered_key
                      ? order.delivered_key
                      : lang === "ar"
                      ? "من 3 دقائق إلى 25 دقيقة يتم تسليمك الكود، يرجى مراجعة صندوق الوارد في حسابك."
                      : "Your key will be delivered within 3 to 25 minutes. Please check your account Inbox."}
                  </p>
                  <Link
                    href="/notifications"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] dark:bg-white px-5 py-2.5 text-[13px] font-semibold text-white dark:text-[#09090b]"
                  >
                    <Inbox className="h-4 w-4" />
                    <span>{lang === "ar" ? "التوجه لصندوق الوارد" : "Go to Inbox"}</span>
                  </Link>
                </div>
              )}

              {order.payment_method === "g2a" && (
                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] p-5 border border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                        {lang === "ar" ? "شراء بطاقة G2A Binance Gift Card" : "Buy G2A Binance Gift Card"}
                      </p>
                      <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                        {lang === "ar" ? "اشترِ البطاقة ثم أرسل الكود في الشات بالأسفل" : "Purchase the card and send the code in the chat below"}
                      </p>
                    </div>
                    <a
                      href={firstG2aUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d1d1f] dark:bg-white px-4 py-2.5 text-[12px] font-semibold text-white dark:text-[#09090b]"
                    >
                      <span>{lang === "ar" ? "فتح رابط G2A" : "Open G2A"}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Order Chat */}
            <div className="silver-card rounded-[26px] p-6">
              <h3 className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white mb-4">
                {lang === "ar" ? "محادثة الطلب" : "Order Chat"}
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto mb-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl px-4 py-2.5 text-[13px] ${
                      m.sender_role === "user"
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#09090b] ms-8"
                        : "bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white me-8"
                    }`}
                  >
                    <p>{m.message}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendChat} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    order.payment_method === "g2a"
                      ? lang === "ar"
                        ? "أرسل كود G2A هنا..."
                        : "Paste your G2A code here..."
                      : lang === "ar"
                      ? "اكتب رسالة للدعم..."
                      : "Write a message..."
                  }
                  className="flex-1 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] px-4 py-2.5 text-[13px] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1d1d1f] dark:bg-white px-4 py-2.5 text-[13px] font-semibold text-white dark:text-[#09090b]"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
