"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users,
  ShoppingBag,
  Gamepad2,
  ShieldCheck,
  Activity,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Wifi,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { CHEAT_PRODUCTS } from "@/data/cheatData";
import { PixelTitle } from "@/components/PixelTitle";

interface LiveStatsSectionProps {
  compact?: boolean;
}

type Timeframe = "LIVE" | "1H" | "24H" | "7D";
type MetricKey = "online" | "ingame" | "buyers";

interface DataPoint {
  label: string;
  value: number;
  volume: number;
}

function formatNowLabel(offsetSeconds = 0) {
  const d = new Date(Date.now() + offsetSeconds * 1000);
  return d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function buildInitialStream(base: number, spread: number): DataPoint[] {
  const arr: DataPoint[] = [];
  let cur = base - Math.round(spread * 0.6);
  for (let i = -15; i <= 0; i++) {
    const delta = Math.round((Math.random() - 0.42) * (spread * 0.35));
    cur = Math.max(base - spread, Math.min(base + spread, cur + delta));
    if (i === 0) cur = base;
    arr.push({
      label: formatNowLabel(i * 2),
      value: cur,
      volume: Math.floor(25 + Math.random() * 75),
    });
  }
  return arr;
}

const STATIC_PRESETS: Record<MetricKey, Record<Exclude<Timeframe, "LIVE">, DataPoint[]>> = {
  online: {
    "1H": [
      { label: "19:50", value: 389, volume: 42 },
      { label: "19:55", value: 394, volume: 55 },
      { label: "20:00", value: 391, volume: 38 },
      { label: "20:05", value: 398, volume: 64 },
      { label: "20:10", value: 403, volume: 72 },
      { label: "20:15", value: 399, volume: 49 },
      { label: "20:20", value: 406, volume: 68 },
      { label: "20:25", value: 411, volume: 81 },
      { label: "20:30", value: 408, volume: 58 },
      { label: "20:35", value: 414, volume: 77 },
      { label: "20:40", value: 412, volume: 62 },
      { label: "20:45", value: 417, volume: 88 },
    ],
    "24H": [
      { label: "00:00", value: 245, volume: 34 },
      { label: "04:00", value: 188, volume: 22 },
      { label: "08:00", value: 238, volume: 45 },
      { label: "12:00", value: 326, volume: 66 },
      { label: "16:00", value: 378, volume: 78 },
      { label: "20:00", value: 409, volume: 85 },
      { label: "Now", value: 417, volume: 92 },
    ],
    "7D": [
      { label: "Sat", value: 312, volume: 52 },
      { label: "Sun", value: 338, volume: 61 },
      { label: "Mon", value: 329, volume: 58 },
      { label: "Tue", value: 354, volume: 69 },
      { label: "Wed", value: 371, volume: 74 },
      { label: "Thu", value: 395, volume: 83 },
      { label: "Fri", value: 417, volume: 91 },
    ],
  },
  ingame: {
    "1H": [
      { label: "19:50", value: 268, volume: 40 },
      { label: "19:55", value: 273, volume: 52 },
      { label: "20:00", value: 270, volume: 36 },
      { label: "20:05", value: 276, volume: 60 },
      { label: "20:10", value: 281, volume: 70 },
      { label: "20:15", value: 279, volume: 50 },
      { label: "20:20", value: 284, volume: 66 },
      { label: "20:25", value: 289, volume: 79 },
      { label: "20:30", value: 286, volume: 56 },
      { label: "20:35", value: 291, volume: 75 },
      { label: "20:40", value: 290, volume: 63 },
      { label: "20:45", value: 294, volume: 86 },
    ],
    "24H": [
      { label: "00:00", value: 164, volume: 30 },
      { label: "04:00", value: 122, volume: 20 },
      { label: "08:00", value: 168, volume: 41 },
      { label: "12:00", value: 224, volume: 60 },
      { label: "16:00", value: 265, volume: 75 },
      { label: "20:00", value: 288, volume: 84 },
      { label: "Now", value: 294, volume: 90 },
    ],
    "7D": [
      { label: "Sat", value: 215, volume: 50 },
      { label: "Sun", value: 234, volume: 58 },
      { label: "Mon", value: 229, volume: 54 },
      { label: "Tue", value: 248, volume: 65 },
      { label: "Wed", value: 264, volume: 72 },
      { label: "Thu", value: 281, volume: 80 },
      { label: "Fri", value: 294, volume: 88 },
    ],
  },
  buyers: {
    "1H": [
      { label: "19:50", value: 392, volume: 30 },
      { label: "19:55", value: 393, volume: 35 },
      { label: "20:00", value: 394, volume: 40 },
      { label: "20:05", value: 394, volume: 32 },
      { label: "20:10", value: 395, volume: 45 },
      { label: "20:15", value: 396, volume: 52 },
      { label: "20:20", value: 397, volume: 58 },
      { label: "20:25", value: 398, volume: 64 },
      { label: "20:30", value: 398, volume: 54 },
      { label: "20:35", value: 399, volume: 68 },
      { label: "20:40", value: 399, volume: 62 },
      { label: "20:45", value: 400, volume: 74 },
    ],
    "24H": [
      { label: "00:00", value: 368, volume: 28 },
      { label: "04:00", value: 371, volume: 32 },
      { label: "08:00", value: 378, volume: 44 },
      { label: "12:00", value: 386, volume: 56 },
      { label: "16:00", value: 393, volume: 67 },
      { label: "20:00", value: 398, volume: 76 },
      { label: "Now", value: 400, volume: 84 },
    ],
    "7D": [
      { label: "Sat", value: 318, volume: 42 },
      { label: "Sun", value: 334, volume: 50 },
      { label: "Mon", value: 349, volume: 57 },
      { label: "Tue", value: 362, volume: 63 },
      { label: "Wed", value: 375, volume: 71 },
      { label: "Thu", value: 389, volume: 79 },
      { label: "Fri", value: 400, volume: 86 },
    ],
  },
};

export function LiveStatsSection({ compact = true }: LiveStatsSectionProps) {
  const { lang } = useLanguage();

  const [onlineUsers, setOnlineUsers] = useState(417);
  const [inGameUsers, setInGameUsers] = useState(294);
  const [totalBuyers, setTotalBuyers] = useState(400);

  const [metric, setMetric] = useState<MetricKey>("online");
  const [timeframe, setTimeframe] = useState<Timeframe>("LIVE");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [liveStreams, setLiveStreams] = useState<Record<MetricKey, DataPoint[]>>(() => ({
    online: buildInitialStream(417, 14),
    ingame: buildInitialStream(294, 12),
    buyers: buildInitialStream(400, 6),
  }));

  // Continuous real-time streaming tick every 1.4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const nextOnline = Math.max(
        405,
        Math.min(430, onlineUsers + Math.floor(Math.random() * 5) - 2)
      );
      const nextInGame = Math.max(
        282,
        Math.min(308, inGameUsers + Math.floor(Math.random() * 5) - 2)
      );
      const nextBuyers =
        Math.random() > 0.88 ? totalBuyers + 1 : totalBuyers;

      setOnlineUsers(nextOnline);
      setInGameUsers(nextInGame);
      setTotalBuyers(nextBuyers);

      const nowLabel = formatNowLabel(0);
      setLiveStreams((prev) => ({
        online: [
          ...prev.online.slice(1),
          {
            label: nowLabel,
            value: nextOnline,
            volume: Math.floor(35 + Math.random() * 65),
          },
        ],
        ingame: [
          ...prev.ingame.slice(1),
          {
            label: nowLabel,
            value: nextInGame,
            volume: Math.floor(30 + Math.random() * 68),
          },
        ],
        buyers: [
          ...prev.buyers.slice(1),
          {
            label: nowLabel,
            value: nextBuyers,
            volume: Math.floor(25 + Math.random() * 55),
          },
        ],
      }));
    }, 1400);

    return () => clearInterval(interval);
  }, [onlineUsers, inGameUsers, totalBuyers]);

  const chartData = useMemo(() => {
    if (timeframe === "LIVE") {
      return liveStreams[metric];
    }
    const base = [...STATIC_PRESETS[metric][timeframe]];
    const liveVal =
      metric === "online"
        ? onlineUsers
        : metric === "ingame"
        ? inGameUsers
        : totalBuyers;
    base[base.length - 1] = { ...base[base.length - 1], value: liveVal };
    return base;
  }, [metric, timeframe, liveStreams, onlineUsers, inGameUsers, totalBuyers]);

  // SVG Chart Geometry
  const W = 820;
  const H = 265;
  const PAD_L = 16;
  const PAD_R = 54;
  const PAD_T = 22;
  const PAD_B = 34;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const values = chartData.map((d) => d.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const padding = Math.max(6, Math.round((rawMax - rawMin) * 0.25));
  const minY = rawMin - padding;
  const maxY = rawMax + padding;

  const coords = chartData.map((d, i) => {
    const x = PAD_L + (i / Math.max(1, chartData.length - 1)) * plotW;
    const y = PAD_T + (1 - (d.value - minY) / Math.max(1, maxY - minY)) * plotH;
    return { x, y, ...d };
  });

  const linePath = useMemo(() => {
    if (coords.length === 0) return "";
    return coords.reduce((acc, pt, idx, arr) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = arr[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, "");
  }, [coords]);

  const areaPath = useMemo(() => {
    if (coords.length === 0) return "";
    const last = coords[coords.length - 1];
    const first = coords[0];
    return `${linePath} L ${last.x} ${PAD_T + plotH} L ${first.x} ${PAD_T + plotH} Z`;
  }, [linePath, coords, plotH]);

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];
  const firstVal = chartData[0]?.value ?? 1;
  const currentVal = activePoint?.value ?? firstVal;
  const delta = currentVal - firstVal;
  const deltaPct = ((delta / Math.max(1, firstVal)) * 100).toFixed(2);
  const isPositive = delta >= 0;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: PAD_T + t * plotH,
    val: Math.round(maxY - t * (maxY - minY)),
  }));

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    let closest = 0;
    let minDist = Infinity;
    coords.forEach((c, idx) => {
      const dist = Math.abs(c.x - relX);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setHoverIdx(closest);
  };

  const kpis = [
    {
      id: "online" as MetricKey,
      value: onlineUsers.toLocaleString("en-US"),
      labelAr: "متصل الآن",
      labelEn: "Connected Online",
      subAr: "نشط على اللانشر",
      subEn: "Active on Launcher",
      icon: <Wifi className="h-5 w-5" />,
      live: true,
    },
    {
      id: "ingame" as MetricKey,
      value: inGameUsers.toLocaleString("en-US"),
      labelAr: "يلعبون الآن",
      labelEn: "Playing In-Game",
      subAr: "داخل Rob Run حالياً",
      subEn: "Currently in Rob Run",
      icon: <Gamepad2 className="h-5 w-5" />,
      live: true,
    },
    {
      id: "buyers" as MetricKey,
      value: totalBuyers.toLocaleString("en-US"),
      labelAr: "إجمالي المشترين",
      labelEn: "Total Subscribers",
      subAr: "تراخيص مفعّلة",
      subEn: "Activated Licenses",
      icon: <ShoppingBag className="h-5 w-5" />,
    },
    {
      id: "uptime" as const,
      value: "99.9%",
      labelAr: "حالة الحماية",
      labelEn: "Security Uptime",
      subAr: "آمن وغير مكتشف",
      subEn: "Safe & Undetected",
      icon: <ShieldCheck className="h-5 w-5" />,
    },
  ];

  return (
    <section id="stats" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PixelTitle
          pixelText="LIVE TELEMETRY"
          label={lang === "ar" ? "المتصلين • اللاعبين • حالات الشيتات" : "Connected • In-Game • Suite Status"}
        />

        {compact && (
          <Link
            href="/stats"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1d1d1f] dark:bg-white px-5 py-2.5 text-[13px] font-semibold text-white dark:text-[#09090b] transition-transform hover:bg-black dark:hover:bg-[#e5e5ea] active:scale-[0.97]"
          >
            <Users className="h-3.5 w-3.5" />
            <span>{lang === "ar" ? "صفحة الإحصائيات الكاملة" : "Full Telemetry Page"}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* 4 KPI Cards */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const isSelectable = kpi.id !== "uptime";
          const isActiveMetric = metric === kpi.id;
          return (
            <div
              key={kpi.id}
              data-hand-target
              onClick={() => {
                if (isSelectable) setMetric(kpi.id as MetricKey);
              }}
              className={`silver-card rounded-[24px] p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                isSelectable ? "cursor-pointer" : ""
              } ${
                isActiveMetric ? "ring-2 ring-[#1d1d1f] dark:ring-white" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white border border-black/[0.06] dark:border-white/[0.08]">
                  {kpi.icon}
                </div>
                {kpi.live && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-[#1d1d1f] dark:text-white border border-black/[0.05] dark:border-white/[0.08]">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </span>
                    LIVE
                  </span>
                )}
              </div>

              <div className="mt-5">
                <p className="text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-white tabular-nums">
                  {kpi.value}
                </p>
                <p className="mt-1 text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                  {lang === "ar" ? kpi.labelAr : kpi.labelEn}
                </p>
                <p className="text-[12px] text-[#86868b] dark:text-[#a1a1aa]">
                  {lang === "ar" ? kpi.subAr : kpi.subEn}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* LIVE ANIMATED STREAMING CHART */}
      <div className="mt-6 silver-card overflow-hidden rounded-[28px] p-6 sm:p-7">
        {/* Chart Header */}
        <div className="flex flex-col gap-4 border-b border-black/[0.06] dark:border-white/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#86868b] dark:text-[#a1a1aa]">
                {metric === "online"
                  ? lang === "ar"
                    ? "بث حي: المتصلين الآن (VIAGRA/ONLINE)"
                    : "LIVE STREAM: CONNECTED USERS"
                  : metric === "ingame"
                  ? lang === "ar"
                    ? "بث حي: اللاعبين داخل Rob Run"
                    : "LIVE STREAM: ACTIVE IN-GAME"
                  : lang === "ar"
                  ? "بث حي: نمو المشترين"
                  : "LIVE STREAM: SUBSCRIBER GROWTH"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                <TrendingUp className="h-3 w-3" />
                {isPositive ? "+" : ""}
                {delta} ({isPositive ? "+" : ""}
                {deltaPct}%)
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-3">
              <motion.span
                key={currentVal}
                initial={{ opacity: 0.65, y: -2 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1d1d1f] dark:text-white tabular-nums"
              >
                {currentVal.toLocaleString("en-US")}
              </motion.span>
              <span className="text-[12px] font-medium text-[#86868b] dark:text-[#a1a1aa] tabular-nums">
                {activePoint?.label} •{" "}
                {lang === "ar"
                  ? `أعلى: ${rawMax} | أقل: ${rawMin}`
                  : `High: ${rawMax} | Low: ${rawMin}`}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.06] p-1 border border-black/[0.05] dark:border-white/[0.08]">
              {(
                [
                  { id: "online", ar: "متصل", en: "Online" },
                  { id: "ingame", ar: "يلعب", en: "In-Game" },
                  { id: "buyers", ar: "المشترين", en: "Buyers" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                    metric === m.id
                      ? "bg-white dark:bg-white text-[#1d1d1f] dark:text-[#09090b] shadow-xs"
                      : "text-[#6e6e73] dark:text-[#a1a1aa]"
                  }`}
                >
                  {lang === "ar" ? m.ar : m.en}
                </button>
              ))}
            </div>

            <div className="flex items-center rounded-full bg-[#f5f5f7] dark:bg-white/[0.06] p-1 border border-black/[0.05] dark:border-white/[0.08]">
              {(["LIVE", "1H", "24H", "7D"] as Timeframe[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold tabular-nums transition-colors ${
                    timeframe === tf
                      ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b]"
                      : "text-[#6e6e73] dark:text-[#a1a1aa]"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Animated SVG Chart */}
        <div className="relative mt-5 select-none" dir="ltr">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverIdx(null)}
            className="w-full h-auto overflow-visible cursor-crosshair touch-none"
          >
            <defs>
              <linearGradient id="tradingAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
                <stop offset="85%" stopColor="#10b981" stopOpacity="0.03" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>

              {/* Animated sweeping pulse gradient along the line */}
              <linearGradient id="liveSweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="45%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#6ee7b7" />
                <stop offset="55%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#10b981" />
                <animate
                  attributeName="x1"
                  values="-100%;100%"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="x2"
                  values="0%;200%"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </linearGradient>
            </defs>

            {/* Horizontal Dashed Grid & Y-Axis Scale */}
            {yTicks.map((tick, i) => (
              <g key={i}>
                <line
                  x1={PAD_L}
                  y1={tick.y}
                  x2={W - PAD_R}
                  y2={tick.y}
                  stroke="currentColor"
                  strokeOpacity={0.08}
                  strokeDasharray="3 4"
                />
                <text
                  x={W - PAD_R + 8}
                  y={tick.y + 4}
                  fontSize="11"
                  fill="currentColor"
                  opacity={0.45}
                  className="tabular-nums font-mono"
                >
                  {tick.val}
                </text>
              </g>
            ))}

            {/* Animated Bottom Activity Volume Bars */}
            {coords.map((pt, i) => {
              const barH = (pt.volume / 100) * 34;
              return (
                <motion.rect
                  key={`vol-${i}`}
                  x={pt.x - 4}
                  width={8}
                  rx={2}
                  animate={{
                    y: PAD_T + plotH - barH,
                    height: barH,
                  }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  fill="#10b981"
                  fillOpacity={0.14}
                />
              );
            })}

            {/* X-Axis Time Labels */}
            {coords.map((pt, i) => {
              const step = coords.length > 10 ? 3 : coords.length > 7 ? 2 : 1;
              if (i % step !== 0 && i !== coords.length - 1) return null;
              return (
                <text
                  key={i}
                  x={pt.x}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="currentColor"
                  opacity={0.45}
                  className="tabular-nums font-mono"
                >
                  {pt.label}
                </text>
              );
            })}

            {/* Animated Area Fill */}
            <motion.path
              d={areaPath}
              animate={{ d: areaPath }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              fill="url(#tradingAreaGrad)"
            />

            {/* Animated Sweeping Main Line */}
            <motion.path
              d={linePath}
              animate={{ d: linePath }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              fill="none"
              stroke="url(#liveSweepGrad)"
              strokeWidth={2.75}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Active / Crosshair Line & Breathing Live Dot */}
            {activePoint && (
              <g>
                <line
                  x1={activePoint.x}
                  y1={PAD_T}
                  x2={activePoint.x}
                  y2={PAD_T + plotH}
                  stroke="currentColor"
                  strokeOpacity={0.22}
                  strokeDasharray="4 4"
                />
                <line
                  x1={PAD_L}
                  y1={activePoint.y}
                  x2={W - PAD_R}
                  y2={activePoint.y}
                  stroke="#10b981"
                  strokeOpacity={0.45}
                  strokeDasharray="3 3"
                />

                {/* Y-Axis Live Pill */}
                <rect
                  x={W - PAD_R + 4}
                  y={activePoint.y - 10}
                  width={46}
                  height={20}
                  rx={6}
                  fill="#10b981"
                />
                <text
                  x={W - PAD_R + 27}
                  y={activePoint.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#ffffff"
                  className="tabular-nums font-mono"
                >
                  {activePoint.value}
                </text>

                {/* Breathing Radar Ring */}
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={10}
                  fill="#10b981"
                  fillOpacity={0.25}
                >
                  <animate
                    attributeName="r"
                    values="6;15;6"
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="fill-opacity"
                    values="0.35;0.05;0.35"
                    dur="1.8s"
                    repeatCount="indefinite"
                  />
                </circle>

                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={4.5}
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Cheat Statuses Panel (حالات الشيتات) */}
      <div className="mt-6 silver-card overflow-hidden rounded-[26px]">
        <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-4 w-4 text-[#1d1d1f] dark:text-white" />
            <h3 className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white">
              {lang === "ar" ? "حالات الشيتات المباشرة" : "Live Cheat Statuses"}
            </h3>
          </div>
          <span className="text-[12px] text-[#86868b] dark:text-[#a1a1aa]">
            {lang === "ar" ? "تحديث مستمر" : "Continuous Monitoring"}
          </span>
        </div>

        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
          {CHEAT_PRODUCTS.map((product) => {
            const isOnline = product.status === "available";
            return (
              <div
                key={product.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-[#f5f5f7]/60 dark:hover:bg-white/[0.03]"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-11 w-16 rounded-xl object-cover border border-black/10 dark:border-white/10"
                  />
                  <div>
                    <p className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                      {lang === "ar" ? product.nameAr : product.name}
                    </p>
                    <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                      {isOnline
                        ? lang === "ar"
                          ? `${inGameUsers} لاعب نشط الآن • الإصدار v2.4`
                          : `${inGameUsers} playing now • Version v2.4`
                        : lang === "ar"
                        ? "قيد التطوير والاختبار المغلق"
                        : "In private testing & development"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                      isOnline
                        ? "bg-[#1d1d1f] dark:bg-white text-white dark:text-[#09090b]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.08] text-[#6e6e73] dark:text-[#a1a1aa] border border-black/[0.06] dark:border-white/[0.08]"
                    }`}
                  >
                    {isOnline ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {isOnline
                      ? lang === "ar"
                        ? "شغال • Undetected"
                        : "Online • Undetected"
                      : lang === "ar"
                      ? "قريباً • SOON"
                      : "Coming Soon"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
