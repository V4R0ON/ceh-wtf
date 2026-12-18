"use client";

import React, { useEffect, useState } from "react";
import { Monitor, Check, Search, RotateCcw, RefreshCw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { VideoBackdrop } from "@/components/VideoBackdrop";
import { PixelTitle } from "@/components/PixelTitle";
import { COOKIE_KEYS, getCookie, setCookie } from "@/lib/cookies";

type MenuTab =
  | "Device"
  | "Aimbot"
  | "Visuals"
  | "World"
  | "Camera"
  | "Skins"
  | "Settings";

function MenuCheckbox({
  label,
  checked,
  onChange,
  rightText,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  rightText?: string;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex w-full items-center justify-between gap-2 py-1 text-start group"
    >
      <span className="flex items-center gap-2.5">
        <span
          style={
            checked
              ? {
                  background: "var(--menu-accent)",
                  borderColor: "var(--menu-c1)",
                }
              : undefined
          }
          className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border transition-colors ${
            checked
              ? "text-[#06080d]"
              : "bg-transparent border-white/20 group-hover:border-white/40"
          }`}
        >
          {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
        </span>
        <span className="text-[12px] text-white/85 group-hover:text-white">
          {label}
        </span>
      </span>
      {rightText && (
        <span
          style={{ color: "var(--menu-c2)" }}
          className="text-[11px] font-medium"
        >
          {rightText}
        </span>
      )}
    </button>
  );
}

function MenuSlider({
  label,
  value,
  min,
  max,
  unit = "",
  displayOverride,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  displayOverride?: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / Math.max(1, max - min)) * 100;
  return (
    <div className="py-1.5">
      <div className="flex items-center justify-between text-[11.5px] mb-1">
        <span className="text-white/80">{label}</span>
        <span className="tabular-nums text-white/60">
          {displayOverride ?? `${value}${unit}`}
        </span>
      </div>
      <div className="relative flex items-center h-3">
        <div className="h-[3px] w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full"
            style={{ width: `${pct}%`, background: "var(--menu-accent)" }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
        <span
          className="pointer-events-none absolute h-2.5 w-2.5 rounded-full shadow"
          style={{
            left: `calc(${pct}% - 5px)`,
            backgroundColor: "var(--menu-c2)",
          }}
        />
      </div>
    </div>
  );
}

function MenuSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="py-1">
      <p className="text-[11px] text-white/50 mb-1">{label}</p>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[5px] bg-[#0b0d14]/80 border border-white/10 px-2.5 py-1.5 text-[12px] text-white/90 focus:outline-none cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-[#0b0d14] text-white">
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

const SKIN_ITEMS = [
  { id: "orig", name: "Original Skin", color: "from-zinc-800 to-zinc-950", accent: "border-white/10" },
  { id: "f2-1", name: "f body 2 type 1 paint 1", color: "from-sky-700 to-slate-900", accent: "border-white/15" },
  { id: "f2-2", name: "f body 2 type 1 paint 2", color: "from-emerald-700 to-slate-900", accent: "border-white/15" },
  { id: "f2-3", name: "f body 2 type 1 paint 3", color: "from-amber-700 to-slate-900", accent: "border-white/15" },
  { id: "f2-4", name: "f body 2 type 1 paint 4", color: "from-zinc-700 to-zinc-950", accent: "border-white/15" },
  { id: "f3-1", name: "f body 3 type 2 paint 1", color: "from-slate-300 to-zinc-800", accent: "border-violet-500/40" },
  { id: "f3-2", name: "f body 3 type 2 paint 2", color: "from-yellow-500 to-zinc-900", accent: "border-violet-500/40" },
  { id: "f3-3", name: "f body 3 type 2 paint 3", color: "from-zinc-300 to-slate-900", accent: "border-violet-500/40" },
  { id: "f5-1", name: "f body 5 type 1 paint 1", color: "from-neutral-800 to-black", accent: "border-violet-500/40" },
  { id: "f16-1", name: "f body 16 type 1 paint 1", color: "from-amber-400 to-amber-900", accent: "border-amber-400" },
  { id: "f16-2", name: "f body 16 type 1 paint 2", color: "from-blue-500 to-slate-900", accent: "border-amber-500/40" },
  { id: "f16-3", name: "f body 16 type 1 paint 3", color: "from-teal-500 to-slate-900", accent: "border-amber-500/40" },
];

export function InteractiveControlCenter() {
  const { lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<MenuTab>("Aimbot");
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const [spoofStatus, setSpoofStatus] = useState<string>(
    "Ready. Rotate the device identity before launching."
  );

  const [aim, setAim] = useState({
    aimbot: true,
    aimPoints: "Head",
    aimRadius: 150,
    smoothing: 5,
    aimStrength: 100,
    maxDistance: 0,
    visibleCheck: false,
    closestFirst: false,
    ignoreKnocked: false,
    targetClan: false,
    targetPolice: false,
    targetParty: false,
    silentAim: false,
    silentPoints: "Auto (Head / Body)",
    silentRadius: 150,
    silentStrength: 100,
    silentMaxDist: 0,
    silentVisible: false,
    silentClosest: false,
    silentIgnoreKnocked: false,
    silentClan: false,
    fovCircle: true,
    silentFovCircle: true,
  });

  const [vis, setVis] = useState({
    enableEsp: true,
    boxes: true,
    boxStyle: "2D Box",
    skeleton: true,
    headMarker: true,
    chams: true,
    chamsVisWall: false,
    boxVisWall: false,
    playerList: true,
    listDistance: true,
    roleCensus: true,
    posX: -1,
    posY: 46,
    playerNames: true,
    namePos: "Below Box",
    playerRole: true,
    rolePos: "Above Box",
    snapline: false,
    snapOrigin: "Bottom",
    weaponIcon: true,
    distance: true,
    armorBar: true,
    healthBar: true,
    crouchInd: false,
  });

  const [world, setWorld] = useState({
    displayMode: "Images" as "Images" | "Text",
    looseItems: false,
    lootNodes: false,
    keys: false,
    cargoEsp: false,
    lootValue: true,
    sellPrice: true,
    priceTotal: true,
    containers: false,
    doors: false,
    iconSize: 30,
    textSize: 11,
    lootDist: 100,
    instantLoot: false,
    instaView: false,
    rarity: "Rare",
    showRadar: true,
    radar3d: false,
    worldMarkers: false,
    radarRange: 150,
    secCam: false,
    hideHacked: false,
    camDist: true,
  });

  const [cam, setCam] = useState({
    fovChanger: 88,
    stretch: 160,
    noFlash: false,
    freeCam: false,
    flySpeed: 100,
    freecamFov: 70,
    driveCam: true,
  });

  const [skinSubTab, setSkinSubTab] = useState("Outfit");
  const [skinSearch, setSkinSearch] = useState("");
  const [skinGender, setSkinGender] = useState<"Auto" | "M" | "F">("Auto");
  const [equippedSkin, setEquippedSkin] = useState("f16-1");

  const [settings, setSettings] = useState({
    streamProof: false,
    themeColor1: "#3b82f6",
    themeColor2: "#5ee8f5",
    gradientMode: true,
  });

  // Load saved Control Panel colors from cookies on mount
  useEffect(() => {
    const c1 = getCookie(COOKIE_KEYS.MENU_C1);
    const c2 = getCookie(COOKIE_KEYS.MENU_C2);
    const grad = getCookie(COOKIE_KEYS.MENU_GRAD);
    if (c1 || c2 || grad !== null) {
      setSettings((prev) => ({
        ...prev,
        themeColor1: c1 || prev.themeColor1,
        themeColor2: c2 || prev.themeColor2,
        gradientMode: grad !== null ? grad === "true" : prev.gradientMode,
      }));
    }
  }, []);

  const updateMenuTheme = (patch: Partial<typeof settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      setCookie(COOKIE_KEYS.MENU_C1, next.themeColor1);
      setCookie(COOKIE_KEYS.MENU_C2, next.themeColor2);
      setCookie(COOKIE_KEYS.MENU_GRAD, String(next.gradientMode));
      return next;
    });
  };

  const notify = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 2000);
  };

  const tabs: MenuTab[] = [
    "Device",
    "Aimbot",
    "Visuals",
    "World",
    "Camera",
    "Skins",
    "Settings",
  ];

  const filteredSkins = SKIN_ITEMS.filter((s) =>
    s.name.toLowerCase().includes(skinSearch.toLowerCase())
  );

  const menuAccent = settings.gradientMode
    ? `linear-gradient(90deg, ${settings.themeColor1}, ${settings.themeColor2})`
    : settings.themeColor1;

  return (
    <section
      id="preview"
      className="relative overflow-hidden bg-[#09090b] text-white py-20 sm:py-28"
    >
      {/* Lightweight angel statue backdrop (no heavy video decoding) */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src="/images/bg-angel.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-top opacity-35 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/85 via-[#09090b]/45 to-[#09090b]/90" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <PixelTitle
            pixelText="CONTROL PANEL"
            label={
              lang === "ar"
                ? "جرّب قائمة الشيت الحقيقية بالكامل وتنقل بين التبويبات"
                : "Interactive Viagra Rob Run Menu — Try every tab live"
            }
            light
          />
          {statusToast && (
            <span
              style={{ background: menuAccent }}
              className="rounded-full px-3.5 py-1 text-[12px] font-bold text-[#06080d] shadow"
            >
              {statusToast}
            </span>
          )}
        </div>

        {/* REAL VIAGRA CHEAT MENU WINDOW (70% translucent glass + full dynamic theme variables) */}
        <div
          dir="ltr"
          style={
            {
              "--menu-c1": settings.themeColor1,
              "--menu-c2": settings.gradientMode ? settings.themeColor2 : settings.themeColor1,
              "--menu-accent": menuAccent,
              borderColor: `${settings.themeColor1}38`,
              boxShadow: `0 24px 72px rgba(0,0,0,0.72), 0 0 36px ${settings.themeColor1}1f`,
            } as React.CSSProperties
          }
          className="mt-8 overflow-hidden rounded-[14px] bg-[#06080d]/82 border text-white"
        >
          {/* Top Navigation Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0a0d14]/70 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1 sm:gap-2">
              <span className="me-2 text-[14px] font-bold tracking-tight text-white">
                Viagra
              </span>
              {tabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`relative px-2.5 py-1 text-[12.5px] font-medium transition-colors ${
                      isActive ? "text-white" : "text-white/50 hover:text-white/80"
                    }`}
                  >
                    {tab}
                    {isActive && (
                      <span
                        style={{ background: menuAccent }}
                        className="absolute inset-x-1 -bottom-2.5 h-[2px]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-[11.5px]">
              <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/10 bg-white/[0.04] px-2.5 py-1 text-white/80">
                <span
                  style={{ backgroundColor: "var(--menu-c2)" }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                8 players
              </span>
              <button
                type="button"
                onClick={() => notify("Config loaded")}
                className="rounded-[5px] px-2.5 py-1 text-white/70 hover:bg-white/10 hover:text-white"
              >
                Load
              </button>
              <button
                type="button"
                onClick={() => notify("Config saved")}
                style={{
                  borderColor: `${settings.themeColor1}85`,
                  backgroundColor: `${settings.themeColor1}28`,
                }}
                className="rounded-[5px] border px-3 py-1 font-medium text-white hover:brightness-110"
              >
                Save
              </button>
            </div>
          </div>

          {/* Menu Tab Content Area */}
          <div className="min-h-[430px] p-5">
            {/* 1. DEVICE SPOOFER */}
            {activeTab === "Device" && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4 rounded-xl border border-white/[0.08] bg-[#0a0d16]/75 p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <img src="/logo.png" alt="" className="h-7 w-7 rounded-md" />
                      <span className="text-[14px] font-bold tracking-wide">VIAGRA</span>
                    </div>
                    <p className="mt-4 text-[10px] tracking-widest text-white/40 uppercase">
                      PRIVATE CLIENT / ROB RUN
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-white">Your game.</h3>
                    <h3
                      style={{ color: "var(--menu-c2)" }}
                      className="text-2xl font-bold"
                    >
                      Your edge.
                    </h3>
                    <p className="mt-1 text-[12px] text-white/50">
                      Everything in one place.
                    </p>

                    <div className="mt-6 space-y-3 text-[12px]">
                      <div className="text-white/40">• Access</div>
                      <div className="text-white/40">• Launch</div>
                      <div className="flex items-center justify-between text-white font-semibold">
                        <span>• Device</span>
                        <span
                          style={{
                            color: "var(--menu-c2)",
                            backgroundColor: `${settings.themeColor1}25`,
                          }}
                          className="rounded px-2 py-0.5 text-[10px]"
                        >
                          ACTIVE
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-white/[0.06] pt-3 text-[10px] text-white/35">
                    <p>DESKTOP EDITION</p>
                    <p>2026.11 / WINDOWS x64</p>
                  </div>
                </div>

                <div className="lg:col-span-8 rounded-xl border border-white/[0.08] bg-[#0a0d16]/75 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        style={{
                          color: "var(--menu-c2)",
                          borderColor: `${settings.themeColor1}40`,
                          backgroundColor: `${settings.themeColor1}15`,
                        }}
                        className="rounded-full border px-3 py-0.5 text-[10px] font-semibold"
                      >
                        ● SPOOFER
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("Aimbot")}
                        className="rounded-full border border-white/10 px-3.5 py-1 text-[11px] text-white/70 hover:bg-white/10"
                      >
                        BACK
                      </button>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <img src="/logo.png" alt="" className="h-10 w-10 rounded-lg" />
                      <div>
                        <h4 className="text-[16px] font-bold">Device Spoofer</h4>
                        <p className="text-[12px] text-white/50">
                          Rotate the hardware identity the game sees.
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#06080d]/70 py-8">
                      <Monitor style={{ color: "var(--menu-c2)" }} className="h-12 w-12" />
                      <span className="mt-3 text-[11px] font-semibold tracking-widest text-white/60">
                        DEVICE CONTROL
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSpoofStatus(
                          `Spoofed HWID: #${Math.random()
                            .toString(16)
                            .substring(2, 10)
                            .toUpperCase()} — Ready.`
                        );
                        notify("Device identity rotated");
                      }}
                      style={{ background: menuAccent }}
                      className="w-full rounded-xl py-3 text-[13px] font-bold text-[#06080d] shadow-lg hover:brightness-105 active:scale-[0.99] transition-transform"
                    >
                      UNBAN DEVICE
                    </button>

                    <div
                      style={{ color: "var(--menu-c2)" }}
                      className="rounded-lg border border-white/[0.07] bg-[#06080d]/70 py-2.5 text-center text-[11px]"
                    >
                      {spoofStatus}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. AIMBOT */}
            {activeTab === "Aimbot" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between mb-2">
                    <span style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold">
                      Main
                    </span>
                    <span className="text-[11px] text-white/40">Aim Assist</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <MenuCheckbox
                      label="Aimbot"
                      checked={aim.aimbot}
                      onChange={() => setAim({ ...aim, aimbot: !aim.aimbot })}
                    />
                    <span className="rounded border border-white/10 bg-white/[0.04] px-3 py-0.5 text-[11px] text-white/75">
                      Alt
                    </span>
                  </div>

                  <MenuSelect
                    label="Aim Points"
                    value={aim.aimPoints}
                    options={["Head", "Neck", "Body", "Closest"]}
                    onChange={(v) => setAim({ ...aim, aimPoints: v })}
                  />

                  <MenuSlider
                    label="Aim Radius"
                    value={aim.aimRadius}
                    min={10}
                    max={300}
                    unit=" px"
                    onChange={(v) => setAim({ ...aim, aimRadius: v })}
                  />
                  <MenuSlider
                    label="Smoothing"
                    value={aim.smoothing}
                    min={1}
                    max={20}
                    onChange={(v) => setAim({ ...aim, smoothing: v })}
                  />
                  <MenuSlider
                    label="Aim Strength"
                    value={aim.aimStrength}
                    min={10}
                    max={100}
                    unit="%"
                    onChange={(v) => setAim({ ...aim, aimStrength: v })}
                  />
                  <MenuSlider
                    label="Max Distance"
                    value={aim.maxDistance}
                    min={0}
                    max={500}
                    displayOverride={aim.maxDistance === 0 ? "Unlimited" : `${aim.maxDistance} m`}
                    onChange={(v) => setAim({ ...aim, maxDistance: v })}
                  />

                  <div className="pt-2 space-y-0.5">
                    <MenuCheckbox
                      label="Visible Check"
                      checked={aim.visibleCheck}
                      rightText={aim.visibleCheck ? "On" : "Off"}
                      onChange={() => setAim({ ...aim, visibleCheck: !aim.visibleCheck })}
                    />
                    <MenuCheckbox label="Closest Target First" checked={aim.closestFirst} onChange={() => setAim({ ...aim, closestFirst: !aim.closestFirst })} />
                    <MenuCheckbox label="Ignore Knocked Players" checked={aim.ignoreKnocked} onChange={() => setAim({ ...aim, ignoreKnocked: !aim.ignoreKnocked })} />
                    <MenuCheckbox label="Target Clan Members" checked={aim.targetClan} onChange={() => setAim({ ...aim, targetClan: !aim.targetClan })} />
                    <MenuCheckbox label="Target Police Coworkers" checked={aim.targetPolice} onChange={() => setAim({ ...aim, targetPolice: !aim.targetPolice })} />
                    <MenuCheckbox label="Target Party Members" checked={aim.targetParty} onChange={() => setAim({ ...aim, targetParty: !aim.targetParty })} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between mb-2">
                    <span style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold">
                      Silent Aim
                    </span>
                    <span className="text-[11px] text-white/40">Risky</span>
                  </div>

                  <MenuCheckbox label="Silent Aim" checked={aim.silentAim} onChange={() => setAim({ ...aim, silentAim: !aim.silentAim })} />

                  <MenuSelect
                    label="Silent Aim Points"
                    value={aim.silentPoints}
                    options={["Auto (Head / Body)", "Head Only", "Body Only"]}
                    onChange={(v) => setAim({ ...aim, silentPoints: v })}
                  />

                  <MenuSlider label="Silent Radius" value={aim.silentRadius} min={10} max={300} unit=" px" onChange={(v) => setAim({ ...aim, silentRadius: v })} />
                  <MenuSlider label="Silent Strength" value={aim.silentStrength} min={10} max={100} unit="%" onChange={(v) => setAim({ ...aim, silentStrength: v })} />
                  <MenuSlider
                    label="Silent Max Distance"
                    value={aim.silentMaxDist}
                    min={0}
                    max={500}
                    displayOverride={aim.silentMaxDist === 0 ? "Unlimited" : `${aim.silentMaxDist} m`}
                    onChange={(v) => setAim({ ...aim, silentMaxDist: v })}
                  />

                  <div className="pt-1 space-y-0.5">
                    <MenuCheckbox label="Visible Check" checked={aim.silentVisible} onChange={() => setAim({ ...aim, silentVisible: !aim.silentVisible })} />
                    <MenuCheckbox label="Closest Target First" checked={aim.silentClosest} onChange={() => setAim({ ...aim, silentClosest: !aim.silentClosest })} />
                    <MenuCheckbox label="Ignore Knocked Players" checked={aim.silentIgnoreKnocked} onChange={() => setAim({ ...aim, silentIgnoreKnocked: !aim.silentIgnoreKnocked })} />
                    <MenuCheckbox label="Target Clan Members" checked={aim.silentClan} onChange={() => setAim({ ...aim, silentClan: !aim.silentClan })} />
                  </div>

                  <div className="pt-3 border-t border-white/[0.07]">
                    <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold mb-1.5">
                      Aimbot Visuals
                    </p>
                    <div className="flex items-center justify-between">
                      <MenuCheckbox label="FOV Circle" checked={aim.fovCircle} onChange={() => setAim({ ...aim, fovCircle: !aim.fovCircle })} />
                      <span className="flex items-center gap-1.5 text-[10px] font-mono text-white/50">
                        {settings.themeColor1.toUpperCase()}{" "}
                        <span style={{ backgroundColor: settings.themeColor1 }} className="h-3 w-5 rounded-[2px]" />
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <MenuCheckbox label="Silent FOV Circle" checked={aim.silentFovCircle} onChange={() => setAim({ ...aim, silentFovCircle: !aim.silentFovCircle })} />
                      <span className="flex items-center gap-1.5 text-[10px] font-mono text-white/50">
                        {settings.themeColor2.toUpperCase()}{" "}
                        <span style={{ backgroundColor: settings.themeColor2 }} className="h-3 w-5 rounded-[2px]" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. VISUALS */}
            {activeTab === "Visuals" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-1">
                  <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold mb-1.5">
                    Players
                  </p>
                  <MenuCheckbox label="Enable ESP Overlay" checked={vis.enableEsp} onChange={() => setVis({ ...vis, enableEsp: !vis.enableEsp })} />
                  <MenuCheckbox label="Boxes" checked={vis.boxes} onChange={() => setVis({ ...vis, boxes: !vis.boxes })} />
                  <MenuSelect label="Box Style" value={vis.boxStyle} options={["2D Box", "Corner Box", "Filled Box"]} onChange={(v) => setVis({ ...vis, boxStyle: v })} />
                  <MenuCheckbox label="Skeleton" checked={vis.skeleton} onChange={() => setVis({ ...vis, skeleton: !vis.skeleton })} />
                  <MenuCheckbox label="Head Marker" checked={vis.headMarker} onChange={() => setVis({ ...vis, headMarker: !vis.headMarker })} />
                  <MenuCheckbox label="Chams" checked={vis.chams} onChange={() => setVis({ ...vis, chams: !vis.chams })} />
                  <MenuCheckbox label="Chams Vis / Wall (Green / Red)" checked={vis.chamsVisWall} onChange={() => setVis({ ...vis, chamsVisWall: !vis.chamsVisWall })} />
                  <MenuCheckbox label="Box Vis / Wall (Green / Red)" checked={vis.boxVisWall} onChange={() => setVis({ ...vis, boxVisWall: !vis.boxVisWall })} />
                  <MenuCheckbox label="Player List" checked={vis.playerList} onChange={() => setVis({ ...vis, playerList: !vis.playerList })} />
                  <MenuCheckbox label="List Distance" checked={vis.listDistance} onChange={() => setVis({ ...vis, listDistance: !vis.listDistance })} />
                  <MenuCheckbox label="Role Census In List" checked={vis.roleCensus} onChange={() => setVis({ ...vis, roleCensus: !vis.roleCensus })} />
                  <MenuSlider label="Player List Position X" value={vis.posX} min={-50} max={200} unit=" px" onChange={(v) => setVis({ ...vis, posX: v })} />
                  <MenuSlider label="Y" value={vis.posY} min={0} max={200} unit=" px" onChange={(v) => setVis({ ...vis, posY: v })} />
                </div>

                <div className="space-y-1">
                  <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold mb-1.5">
                    Labels & Bars
                  </p>
                  <MenuCheckbox label="Player Names" checked={vis.playerNames} onChange={() => setVis({ ...vis, playerNames: !vis.playerNames })} />
                  <MenuSelect label="Name Position" value={vis.namePos} options={["Below Box", "Above Box"]} onChange={(v) => setVis({ ...vis, namePos: v })} />
                  <MenuCheckbox label="Player Role" checked={vis.playerRole} onChange={() => setVis({ ...vis, playerRole: !vis.playerRole })} />
                  <MenuSelect label="Role Position" value={vis.rolePos} options={["Above Box", "Below Box"]} onChange={(v) => setVis({ ...vis, rolePos: v })} />
                  <MenuCheckbox label="Snapline" checked={vis.snapline} onChange={() => setVis({ ...vis, snapline: !vis.snapline })} />
                  <MenuSelect label="Snapline Origin" value={vis.snapOrigin} options={["Bottom", "Center", "Top"]} onChange={(v) => setVis({ ...vis, snapOrigin: v })} />
                  <MenuCheckbox label="Weapon Icon" checked={vis.weaponIcon} onChange={() => setVis({ ...vis, weaponIcon: !vis.weaponIcon })} />
                  <MenuCheckbox label="Distance" checked={vis.distance} onChange={() => setVis({ ...vis, distance: !vis.distance })} />
                  <MenuCheckbox label="Armor Bar" checked={vis.armorBar} onChange={() => setVis({ ...vis, armorBar: !vis.armorBar })} />
                  <MenuCheckbox label="Health Bar" checked={vis.healthBar} onChange={() => setVis({ ...vis, healthBar: !vis.healthBar })} />
                  <MenuCheckbox label="Crouch Indicator" checked={vis.crouchInd} onChange={() => setVis({ ...vis, crouchInd: !vis.crouchInd })} />
                </div>
              </div>
            )}

            {/* 4. WORLD */}
            {activeTab === "World" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-1">
                  <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold mb-1.5">
                    Loot ESP
                  </p>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-[12px] text-white/80">Display Mode</span>
                    <div className="flex rounded bg-white/[0.06] p-0.5 text-[11px]">
                      {(["Images", "Text"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setWorld({ ...world, displayMode: m })}
                          style={
                            world.displayMode === m
                              ? { background: menuAccent, color: "#06080d" }
                              : undefined
                          }
                          className={`rounded px-2.5 py-0.5 font-semibold ${
                            world.displayMode === m ? "" : "text-white/60"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <MenuCheckbox label="Loose Items" checked={world.looseItems} onChange={() => setWorld({ ...world, looseItems: !world.looseItems })} />
                  <MenuCheckbox label="Loot Nodes" checked={world.lootNodes} onChange={() => setWorld({ ...world, lootNodes: !world.lootNodes })} />
                  <MenuCheckbox label="Keys" checked={world.keys} onChange={() => setWorld({ ...world, keys: !world.keys })} />
                  <MenuCheckbox label="Cargo ESP" checked={world.cargoEsp} onChange={() => setWorld({ ...world, cargoEsp: !world.cargoEsp })} />
                  <MenuCheckbox label="Loot & Cargo Value" checked={world.lootValue} onChange={() => setWorld({ ...world, lootValue: !world.lootValue })} />
                  <MenuCheckbox label="Sell Price Labels" checked={world.sellPrice} onChange={() => setWorld({ ...world, sellPrice: !world.sellPrice })} />
                  <MenuCheckbox label="Price Total On Screen" checked={world.priceTotal} onChange={() => setWorld({ ...world, priceTotal: !world.priceTotal })} />
                  <MenuCheckbox label="Containers" checked={world.containers} onChange={() => setWorld({ ...world, containers: !world.containers })} />
                  <MenuCheckbox label="Doors" checked={world.doors} onChange={() => setWorld({ ...world, doors: !world.doors })} />
                  <MenuSlider label="Loot Icon Size" value={world.iconSize} min={10} max={60} unit=" px" onChange={(v) => setWorld({ ...world, iconSize: v })} />
                  <MenuSlider label="Loot Text Size" value={world.textSize} min={8} max={24} unit=" px" onChange={(v) => setWorld({ ...world, textSize: v })} />
                  <MenuSlider label="Loot Max Distance" value={world.lootDist} min={10} max={300} unit=" m" onChange={(v) => setWorld({ ...world, lootDist: v })} />
                </div>

                <div className="space-y-2">
                  <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold">
                    Rarity Filter & Actions
                  </p>
                  <MenuCheckbox label="Instant Loot" checked={world.instantLoot} onChange={() => setWorld({ ...world, instantLoot: !world.instantLoot })} />
                  <MenuCheckbox label="Insta View Loot" checked={world.instaView} onChange={() => setWorld({ ...world, instaView: !world.instaView })} />

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      { name: "None", dot: "bg-zinc-400" },
                      { name: "Common", dot: "bg-white" },
                      { name: "Uncommon", dot: "bg-emerald-400" },
                      { name: "Rare", dot: "bg-sky-400" },
                      { name: "Epic", dot: "bg-violet-400" },
                      { name: "Legendary", dot: "bg-amber-400" },
                      { name: "Exotic", dot: "bg-rose-400" },
                    ].map((r) => (
                      <button
                        key={r.name}
                        type="button"
                        onClick={() => setWorld({ ...world, rarity: r.name })}
                        style={
                          world.rarity === r.name
                            ? {
                                borderColor: settings.themeColor1,
                                backgroundColor: `${settings.themeColor1}26`,
                              }
                            : undefined
                        }
                        className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          world.rarity === r.name
                            ? "text-white"
                            : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${r.dot}`} />
                        {r.name}
                      </button>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/[0.07] space-y-1">
                    <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold">
                      Radar
                    </p>
                    <MenuCheckbox label="Show Radar" checked={world.showRadar} onChange={() => setWorld({ ...world, showRadar: !world.showRadar })} />
                    <MenuCheckbox label="3D Radar Icons" checked={world.radar3d} onChange={() => setWorld({ ...world, radar3d: !world.radar3d })} />
                    <MenuCheckbox label="Include World Markers" checked={world.worldMarkers} onChange={() => setWorld({ ...world, worldMarkers: !world.worldMarkers })} />
                    <MenuSlider label="Radar Range" value={world.radarRange} min={25} max={300} unit=" m" onChange={(v) => setWorld({ ...world, radarRange: v })} />
                  </div>

                  <div className="pt-3 border-t border-white/[0.07] space-y-1">
                    <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold">
                      Cameras & Alarms ESP
                    </p>
                    <MenuCheckbox label="Security Camera ESP" checked={world.secCam} onChange={() => setWorld({ ...world, secCam: !world.secCam })} />
                    <MenuCheckbox label="Hide Hacked Cameras" checked={world.hideHacked} onChange={() => setWorld({ ...world, hideHacked: !world.hideHacked })} />
                    <MenuCheckbox label="Show Camera Distance" checked={world.camDist} onChange={() => setWorld({ ...world, camDist: !world.camDist })} />
                  </div>
                </div>
              </div>
            )}

            {/* 5. CAMERA */}
            {activeTab === "Camera" && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold">
                      Lens
                    </span>
                    <span className="text-[11px] text-white/40">Projection</span>
                  </div>
                  <MenuSlider label="FOV Changer" value={cam.fovChanger} min={50} max={130} unit="°" onChange={(v) => setCam({ ...cam, fovChanger: v })} />
                  <MenuSlider label="Stretch (Aspect)" value={cam.stretch} min={80} max={200} unit="%" onChange={(v) => setCam({ ...cam, stretch: v })} />
                  <MenuCheckbox label="No Flash (Anti-Blind)" checked={cam.noFlash} onChange={() => setCam({ ...cam, noFlash: !cam.noFlash })} />

                  <div className="mt-4 space-y-2 border-t border-white/[0.07] pt-3 text-[12px]">
                    <div className="flex justify-between">
                      <span className="text-white/60">Overlay lens</span>
                      <span style={{ color: "var(--menu-c2)" }} className="tabular-nums">
                        {cam.fovChanger}°
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">FOV Changer</span>
                      <span className="text-white/80">Drives live game & overlay FOV</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Stretch (Aspect)</span>
                      <span className="text-white/80">100% = native aspect</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold">
                      Free Camera
                    </span>
                    <span className="text-[11px] text-white/40">F3</span>
                  </div>
                  <MenuCheckbox
                    label="Free Camera"
                    checked={cam.freeCam}
                    rightText={cam.freeCam ? "Active" : "Following"}
                    onChange={() => setCam({ ...cam, freeCam: !cam.freeCam })}
                  />
                  <MenuSlider label="Fly Speed" value={cam.flySpeed} min={20} max={300} unit="%" onChange={(v) => setCam({ ...cam, flySpeed: v })} />
                  <MenuSlider label="Freecam FOV" value={cam.freecamFov} min={40} max={120} unit="°" onChange={(v) => setCam({ ...cam, freecamFov: v })} />
                  <MenuCheckbox label="Drive Game Camera" checked={cam.driveCam} onChange={() => setCam({ ...cam, driveCam: !cam.driveCam })} />

                  <div className="mt-3 space-y-2 pt-2 text-[12px]">
                    {[
                      ["Look", "Mouse / RMB / Arrows"],
                      ["Move", "W A S D"],
                      ["Up / Down", "E / Q"],
                      ["Boost", "Shift"],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between">
                        <span className="text-white/60">{k}</span>
                        <span
                          style={{ color: "var(--menu-c2)" }}
                          className="rounded border border-white/10 bg-[#0b0d14]/80 px-2.5 py-0.5 font-mono text-[11px]"
                        >
                          {v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. SKINS */}
            {activeTab === "Skins" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[12px]">
                    <span style={{ color: "var(--menu-c2)" }} className="font-semibold">
                      Skin Changer
                    </span>
                    <span className="text-emerald-400">Ready (F)</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11.5px]">
                    {[
                      "Outfit",
                      "Hair",
                      "Head",
                      "Beard",
                      "Face Marks",
                      "Bag",
                      "Mask",
                      "Keychain",
                      "Weapon",
                      "Colors",
                    ].map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSkinSubTab(sub)}
                        style={
                          skinSubTab === sub
                            ? { borderColor: settings.themeColor1 }
                            : undefined
                        }
                        className={`px-2 py-1 border-b-2 transition-colors ${
                          skinSubTab === sub
                            ? "text-white font-semibold"
                            : "border-transparent text-white/50 hover:text-white"
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                    <input
                      type="text"
                      value={skinSearch}
                      onChange={(e) => setSkinSearch(e.target.value)}
                      placeholder="Search Skins"
                      className="w-full rounded-[6px] border border-white/10 bg-[#0b0d14]/80 py-1.5 pl-8 pr-3 text-[12px] text-white placeholder:text-white/35 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px]">
                    {(["Auto", "M", "F"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSkinGender(g)}
                        style={
                          skinGender === g
                            ? { background: menuAccent, color: "#06080d" }
                            : undefined
                        }
                        className={`rounded px-2.5 py-1 font-semibold ${
                          skinGender === g
                            ? ""
                            : "bg-white/[0.05] text-white/70 hover:bg-white/10"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => notify("Skins refreshed")}
                      className="inline-flex items-center gap-1 rounded bg-white/[0.05] px-2.5 py-1 text-white/70 hover:bg-white/10"
                    >
                      <RefreshCw className="h-3 w-3" /> Refresh
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEquippedSkin("orig");
                        notify("Reset to Original Skin");
                      }}
                      className="inline-flex items-center gap-1 rounded bg-white/[0.05] px-2.5 py-1 text-white/70 hover:bg-white/10"
                    >
                      <RotateCcw className="h-3 w-3" /> Reset
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
                  {filteredSkins.map((item) => {
                    const active = equippedSkin === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setEquippedSkin(item.id);
                          notify(`Equipped ${item.name}`);
                        }}
                        style={
                          active
                            ? {
                                borderColor: settings.themeColor1,
                                boxShadow: `0 0 0 1px ${settings.themeColor1}`,
                              }
                            : undefined
                        }
                        className={`flex flex-col items-center justify-between rounded-lg border bg-[#0b0d14]/80 p-2.5 text-center transition-all hover:border-white/40 ${
                          active ? "" : item.accent
                        }`}
                      >
                        <div
                          className={`h-14 w-10 rounded-md bg-gradient-to-b ${item.color} border border-white/10 shadow-inner`}
                        />
                        <span className="mt-2 line-clamp-1 text-[10px] text-white/80">
                          {item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-white/45 pt-1">
                  <span>Loaded: 34 outfits, 30 masks, 72 weapon skins</span>
                  <span>Click any item to equip instantly</span>
                </div>
              </div>
            )}

            {/* 7. SETTINGS */}
            {activeTab === "Settings" && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold mb-2">
                      Capture Privacy
                    </p>
                    <MenuCheckbox
                      label="Stream Proof"
                      checked={settings.streamProof}
                      onChange={() =>
                        setSettings({
                          ...settings,
                          streamProof: !settings.streamProof,
                        })
                      }
                    />
                    <p className="mt-2 text-[11px] text-white/45 leading-relaxed">
                      Exclude the overlay and menu from supported Windows screen capture. Capture software support may vary.
                    </p>
                  </div>

                  <div className="border-t border-white/[0.07] pt-4">
                    <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold mb-2">
                      Colors
                    </p>
                    <div className="space-y-2 text-[12px]">
                      {[
                        ["Default Marker", settings.themeColor1],
                        ["Secondary Accent", settings.themeColor2],
                        ["Downed Marker", "#FFFFFF"],
                        ["Name", "#FFFFFF"],
                        ["Weapon", "#FFFFFF"],
                        ["Distance", "#FFFFFF"],
                      ].map(([name, hex]) => (
                        <div key={name} className="flex items-center justify-between">
                          <span className="text-white/80">{name}</span>
                          <span className="flex items-center gap-2 font-mono text-[11px] text-white/45">
                            {hex.toUpperCase()}
                            <span
                              style={{ backgroundColor: hex }}
                              className="h-3.5 w-6 rounded-[3px] border border-white/10"
                            />
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <p style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold mb-3">
                      Hotkeys & Config
                    </p>
                    <div className="space-y-3 text-[12px]">
                      {[
                        ["Toggle Menu", "F1"],
                        ["Toggle Overlay", "Insert"],
                        ["Safe Exit & Unload", "End"],
                        ["Close Menu", "Esc"],
                      ].map(([label, key]) => (
                        <div key={label} className="flex items-center justify-between">
                          <span className="text-white/85">{label}</span>
                          <span
                            style={{ color: "var(--menu-c2)" }}
                            className="rounded border border-white/10 bg-[#0b0d14]/70 px-3 py-0.5 font-mono text-[11px]"
                          >
                            {key}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Menu Theme & Dual-Color Gradient (Update Pending) */}
                  <div className="border-t border-white/[0.07] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span style={{ color: "var(--menu-c2)" }} className="text-[12px] font-semibold">
                        Menu Theme & Mix
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-pulse" />
                        Update Pending • التحديث القادم
                      </span>
                    </div>

                    <MenuCheckbox
                      label="Dual-Color Gradient Mix"
                      checked={settings.gradientMode}
                      onChange={() =>
                        updateMenuTheme({ gradientMode: !settings.gradientMode })
                      }
                    />

                    <div className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
                      <label className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b0d14]/70 px-3 py-2 cursor-pointer">
                        <span className="text-white/75">Primary</span>
                        <input
                          type="color"
                          value={settings.themeColor1}
                          onChange={(e) =>
                            updateMenuTheme({ themeColor1: e.target.value })
                          }
                          className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                      </label>

                      <label className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b0d14]/70 px-3 py-2 cursor-pointer">
                        <span className="text-white/75">Secondary</span>
                        <input
                          type="color"
                          value={settings.themeColor2}
                          onChange={(e) =>
                            updateMenuTheme({ themeColor2: e.target.value })
                          }
                          className="h-5 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                      </label>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {[
                        { name: "Cobalt Ice", c1: "#3b82f6", c2: "#5ee8f5" },
                        { name: "Silver Frost", c1: "#ffffff", c2: "#94a3b8" },
                        { name: "Violet Pulse", c1: "#8b5cf6", c2: "#ec4899" },
                        { name: "Emerald Mint", c1: "#10b981", c2: "#38bdf8" },
                      ].map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => {
                            updateMenuTheme({
                              themeColor1: preset.c1,
                              themeColor2: preset.c2,
                              gradientMode: true,
                            });
                            notify(`Theme: ${preset.name}`);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10.5px] text-white/80 hover:border-white/30"
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              background: `linear-gradient(135deg, ${preset.c1}, ${preset.c2})`,
                            }}
                          />
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0a0d14]/70 px-4 py-2 text-[11px]">
            <span style={{ color: "var(--menu-c2)" }} className="inline-flex items-center gap-1.5">
              <span
                style={{ backgroundColor: "var(--menu-c2)" }}
                className="h-1.5 w-1.5 rounded-full"
              />
              Rob Run (Attached)
            </span>
            <div className="flex items-center gap-4 text-white/45 font-mono">
              <span>Menu: F1</span>
              <span>Overlay: Insert</span>
              <span>Exit: End</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
