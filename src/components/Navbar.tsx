"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Marquee from "react-fast-marquee";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  Menu,
  X,
  ArrowUpRight,
  Sun,
  Moon,
  Layers,
  Sliders,
  Cpu,
  Activity,
  DollarSign,
  Zap,
  ShieldCheck,
  Gift,
  KeyRound,
  User,
  ShoppingBag,
  LogOut,
  ChevronDown,
  Inbox,
  Shield,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useCart } from "@/context/CartContext";
import { AuthModal } from "@/components/AuthModal";
import { DISCORD_URL } from "@/data/cheatData";
import { csrfFetch } from "@/lib/csrfClient";

function DiscordGlyph({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  );
}

function ViagraHexGlyph({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className} aria-hidden="true">
      <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" />
      <path d="M8.5 8.5L12 16l3.5-7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface AuthUser {
  provider: string;
  identifier: string;
  displayName: string;
  avatarUrl: string;
  role: "user" | "support" | "head_admin" | "owner";
}

export function Navbar() {
  const { lang, setLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { totalCount, setIsOpen: setCartOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await csrfFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  };

  const navLinks = [
    { href: "/#products", labelAr: "الشيتات", labelEn: "Suite", icon: <Layers className="h-3.5 w-3.5" /> },
    { href: "/#preview", labelAr: "التحكم", labelEn: "Control", icon: <Sliders className="h-3.5 w-3.5" /> },
    { href: "/#features", labelAr: "المميزات", labelEn: "Features", icon: <Cpu className="h-3.5 w-3.5" /> },
    { href: "/stats", labelAr: "الإحصائيات", labelEn: "Stats", icon: <Activity className="h-3.5 w-3.5" /> },
    { href: "/pricing", labelAr: "الأسعار", labelEn: "Pricing", icon: <DollarSign className="h-3.5 w-3.5" /> },
  ];

  const topStripItems = [
    { icon: <ViagraHexGlyph className="h-3 w-3" />, text: "VIAGRA ROB RUN" },
    { icon: <Zap className="h-3 w-3" />, text: "AVAILABLE NOW" },
    { icon: <ShieldCheck className="h-3 w-3" />, text: "UNDETECTED" },
    { icon: <DiscordGlyph className="h-3 w-3" />, text: "DISCORD.GG/C-H" },
    { icon: <Gift className="h-3 w-3" />, text: "2 BOOSTS = 4H FREE + 10% OFF" },
    { icon: <KeyRound className="h-3 w-3" />, text: "CHEAT & SPOOFER FROM $5.00" },
  ];

  const secondStripItems = [
    { icon: <ViagraHexGlyph className="h-3 w-3" />, text: "CHEAT MTA SOON" },
    { icon: <ViagraHexGlyph className="h-3 w-3" />, text: "VIAGRA FIVEM SOON" },
    { icon: <ViagraHexGlyph className="h-3 w-3" />, text: "BRAWLHALLA SOON" },
    { icon: <ShieldCheck className="h-3 w-3" />, text: "136 SKINS • SPOOFER" },
    { icon: <DiscordGlyph className="h-3 w-3" />, text: "TICKET SUPPORT" },
  ];

  return (
    <div className="sticky top-0 z-50 w-full">
      {/* TIGHTLY PACKED KINETIC TICKER STRIPS DIRECTLY ABOVE NAVBAR */}
      <div
        dir="ltr"
        className="relative h-12 w-full overflow-hidden bg-[#ebebf0] dark:bg-[#09090b] border-b border-black/15 dark:border-white/15"
      >
        {/* Top tight black strip */}
        <div className="absolute -inset-x-6 top-0 -rotate-[0.8deg] bg-[#111114] text-white border-b border-white/15 py-0.5 shadow-sm">
          <Marquee speed={44} gradient={false} autoFill>
            <div className="flex items-center">
              {topStripItems.map((item, i) => (
                <span
                  key={i}
                  className="mx-1.5 inline-flex items-center gap-1 text-[10px] font-bold tracking-[0.06em] uppercase whitespace-nowrap"
                >
                  {item.icon}
                  <span>{item.text}</span>
                  <span className="ms-1 text-white/30">///</span>
                </span>
              ))}
            </div>
          </Marquee>
        </div>

        {/* Bottom tight white strip (touching/overlapping) */}
        <div className="absolute -inset-x-6 bottom-0 rotate-[0.8deg] bg-white text-[#1d1d1f] border-y border-[#1d1d1f] py-0.5 shadow-sm z-10">
          <Marquee speed={50} direction="right" gradient={false} autoFill>
            <div className="flex items-center">
              {secondStripItems.map((item, i) => (
                <span
                  key={i}
                  className="mx-1.5 inline-flex items-center gap-1 text-[10px] font-extrabold tracking-[0.05em] uppercase whitespace-nowrap"
                >
                  {item.icon}
                  <span>{item.text}</span>
                  <span className="ms-1 text-black/25">•</span>
                </span>
              ))}
            </div>
          </Marquee>
        </div>
      </div>

      {/* MAIN FROSTED GLASS NAVBAR */}
      <header className="w-full ios-glass border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Brand / Logo -> Normal Home Link */}
          <Link
            href="/"
            className="flex items-center gap-2.5 transition-transform duration-150 active:scale-[0.97]"
          >
            <div className="h-8 w-8 overflow-hidden rounded-[9px] border border-black/10 dark:border-white/15 bg-black shadow-xs">
              <img
                src="/logo.png"
                alt="Viagra Cheat"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
              Viagra Cheat
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium text-[#6e6e73] dark:text-[#a1a1aa] transition-colors duration-150 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] hover:text-[#1d1d1f] dark:hover:text-white"
              >
                {item.icon}
                <span>{lang === "ar" ? item.labelAr : item.labelEn}</span>
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1] transition-[transform,background-color] duration-150 hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] active:scale-95"
            >
              {theme === "light" ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </button>

            <div
              className="relative flex items-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] p-0.5 border border-black/[0.06] dark:border-white/[0.08]"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => setLang("ar")}
                className={`relative z-10 rounded-full px-2.5 py-1 text-[12px] font-semibold transition-colors duration-150 ${
                  lang === "ar"
                    ? "text-[#1d1d1f] dark:text-[#09090b]"
                    : "text-[#86868b] dark:text-[#a1a1aa]"
                }`}
              >
                {lang === "ar" && (
                  <motion.span
                    layoutId="lang-pill"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.1)]"
                  />
                )}
                عربي
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`relative z-10 rounded-full px-2.5 py-1 text-[12px] font-semibold transition-colors duration-150 ${
                  lang === "en"
                    ? "text-[#1d1d1f] dark:text-[#09090b]"
                    : "text-[#86868b] dark:text-[#a1a1aa]"
                }`}
              >
                {lang === "en" && (
                  <motion.span
                    layoutId="lang-pill"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.1)]"
                  />
                )}
                EN
              </button>
            </div>

            {/* Auth / User Profile Pill */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] dark:bg-white ps-1.5 pe-3 py-1 text-[12px] font-semibold text-white dark:text-[#09090b] transition-transform active:scale-95"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 dark:bg-black/15 text-[11px] font-bold">
                      {user.displayName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {user.displayName}
                  </span>
                  <ChevronDown className="h-3 w-3 opacity-70" />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="silver-card absolute end-0 mt-2 w-44 overflow-hidden rounded-2xl p-1.5 shadow-xl z-50"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          setCartOpen(true);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-[#1d1d1f] dark:text-white hover:bg-[#f5f5f7] dark:hover:bg-white/[0.08]"
                      >
                        <span className="flex items-center gap-2">
                          <ShoppingBag className="h-4 w-4" />
                          <span>{lang === "ar" ? "السلة" : "Cart"}</span>
                        </span>
                        {totalCount > 0 && (
                          <span className="rounded-full bg-[#1d1d1f] dark:bg-white px-2 py-0.5 text-[10px] font-bold text-white dark:text-[#09090b]">
                            {totalCount}
                          </span>
                        )}
                      </button>

                      <Link
                        href="/notifications"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-[#1d1d1f] dark:text-white hover:bg-[#f5f5f7] dark:hover:bg-white/[0.08]"
                      >
                        <Inbox className="h-4 w-4" />
                        <span>{lang === "ar" ? "صندوق الوارد" : "Inbox"}</span>
                      </Link>

                      {user.role !== "user" && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold text-[#1d1d1f] dark:text-white hover:bg-[#f5f5f7] dark:hover:bg-white/[0.08]"
                        >
                          <Shield className="h-4 w-4" />
                          <span>{lang === "ar" ? "تحكم" : "Admin Panel"}</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{lang === "ar" ? "تسجيل الخروج" : "Sign Out"}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                aria-label="Sign In"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white px-3.5 py-1.5 text-[12px] font-semibold text-white dark:text-[#09090b] transition-transform active:scale-95"
              >
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {lang === "ar" ? "تسجيل الدخول" : "Sign In"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.1] lg:hidden active:scale-95 transition-transform"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-black/[0.06] dark:border-white/[0.08] bg-white/95 dark:bg-[#111114]/95 backdrop-blur-2xl lg:hidden"
            >
              <div className="flex flex-col gap-1 px-4 py-3">
                {navLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-[#1d1d1f] dark:text-white hover:bg-[#f5f5f7] dark:hover:bg-white/[0.06] active:scale-[0.99] transition-transform"
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      {lang === "ar" ? item.labelAr : item.labelEn}
                    </span>
                    <Globe className="h-4 w-4 text-[#86868b]" />
                  </Link>
                ))}
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-[#1d1d1f] dark:bg-white px-4 py-3 text-[14px] font-semibold text-white dark:text-[#09090b] active:scale-[0.98] transition-transform"
                >
                  <span>{lang === "ar" ? "انضم لديسكورد الشيت" : "Join Official Discord"}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
