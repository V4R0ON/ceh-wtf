export const DISCORD_URL = "https://discord.gg/c-h";

export interface CheatProduct {
  id: string;
  name: string;
  nameAr: string;
  status: "available" | "soon";
  tagline: string;
  taglineAr: string;
  badge: string;
  badgeAr: string;
  image: string;
  highlights: string[];
}

export const CHEAT_PRODUCTS: CheatProduct[] = [
  {
    id: "rob-run",
    name: "Viagra Rob Run Cheat",
    nameAr: "شيت روب رن — Viagra Rob Run",
    status: "available",
    tagline: "Full-featured private suite with memory-mapped execution, ESP, aim assist, radar & 136 skins.",
    taglineAr: "متاح الآن بالكامل — نظام حماية خاص، إيم أسيست، رادار حي، و١٣٦ سكن وتخصيص.",
    badge: "AVAILABLE NOW",
    badgeAr: "متاح الآن",
    image: "/images/rob-run.jpg",
    highlights: ["Aim Assist & FOV", "2D/3D Radar & Loot", "136 Skins", "Device Spoofer"],
  },
  {
    id: "mta",
    name: "Cheat MTA",
    nameAr: "Cheat MTA",
    status: "soon",
    tagline: "Next-generation Multi Theft Auto suite with vehicle spawn, ESP, god mode & anti-ban.",
    taglineAr: "شيت MTA قادم قريباً — قيد التطوير والاختبار.",
    badge: "SOON",
    badgeAr: "قريباً",
    image: "/images/mta.jpg",
    highlights: ["MTA Support", "ESP Players", "Vehicle Spawn", "Anti Kick & Ban"],
  },
  {
    id: "fivem",
    name: "Viagra・FiveM",
    nameAr: "Viagra・FiveM",
    status: "soon",
    tagline: "Undetected FiveM framework with no crash, ESP players, vehicle spawn & anti-ban.",
    taglineAr: "شيت FiveM قادم قريباً — حماية متكاملة وواجهة احترافية.",
    badge: "SOON",
    badgeAr: "قريباً",
    image: "/images/fivem.jpg",
    highlights: ["FiveM Support", "No Crash", "ESP Players", "Anti Kick & Ban"],
  },
  {
    id: "brawlhalla",
    name: "Viagra・Brawlhalla",
    nameAr: "Viagra・Brawlhalla",
    status: "soon",
    tagline: "Precision frame-perfect assist with auto dodge, no cooldown, ESP & damage display.",
    taglineAr: "شيت Brawlhalla قادم قريباً — دقة عالية واستجابة فورية.",
    badge: "SOON",
    badgeAr: "قريباً",
    image: "/images/brawlhalla.jpg",
    highlights: ["Auto Dodge", "No Cooldown", "Show Damage", "Anti AFK"],
  },
];

export interface FeatureCategory {
  number: string;
  id: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  items: string[];
  highlight?: string;
}

export const ROB_RUN_FEATURES: FeatureCategory[] = [
  {
    number: "01",
    id: "launcher",
    title: "LAUNCHER & SECURITY",
    titleAr: "اللانشر والحماية",
    subtitle: "Hardware-level protection & seamless key management",
    subtitleAr: "حماية متقدمة للنظام وإدارة المفاتيح بسهولة",
    items: [
      "Private License System",
      "Auto-Save & Switch Key",
      "Integrated Device Spoofer",
      "Device Management",
      "Environment Integrity Check",
      "Memory-Mapped Execution",
      "Automatic Overlay Integration",
    ],
  },
  {
    number: "02",
    id: "aim",
    title: "AIM ASSIST",
    titleAr: "مساعد التصويب",
    subtitle: "Precision targeting with customizable smoothing & FOV",
    subtitleAr: "تصويب دقيق مع تحكم كامل في السرعة والدائرة",
    items: [
      "Main Aim Assist",
      "Head / Body Targeting",
      "Aim Radius & Smoothing",
      "Aim Strength & Max Range",
      "Custom FOV Circles",
      "Visible Check",
      "Closest Target First",
      "Target Filters",
    ],
  },
  {
    number: "03",
    id: "visuals",
    title: "VISUALS & PLAYER DISPLAY",
    titleAr: "الفيجوالز وعرض اللاعبين",
    subtitle: "Crystal-clear ESP, skeleton, chams & 360° threat alerts",
    subtitleAr: "رؤية شاملة للاعبين والمركبات وتنبيهات ٣٦٠ درجة",
    items: [
      "Player Information",
      "2D Boxes / Skeleton / Head Markers",
      "Chams & Visibility Colors",
      "Player Names / Roles / Weapons",
      "Health & Armor Bars",
      "Vehicle Information",
      "360° Threat Indicators",
      "HUD Alerts & Warnings",
    ],
  },
  {
    number: "04",
    id: "world",
    title: "WORLD & RADAR",
    titleAr: "العالم والرادار",
    subtitle: "Live 2D/3D radar, rarity loot filters & ATM tracking",
    subtitleAr: "رادار حي وتتبع اللوت والأسعار والكاميرات",
    items: [
      "Loot Information (Images / Text)",
      "Keys / Crates / Doors / Cargo",
      "Loot Prices & Total Value",
      "Rarity Filters (Common → Exotic)",
      "ATM & Cash Information",
      "Live Radar",
      "3D Radar Icons",
      "Cameras & Alarms",
    ],
  },
  {
    number: "05",
    id: "camera",
    title: "CAMERA & VISUAL SETTINGS",
    titleAr: "الكاميرا والإعدادات البصرية",
    subtitle: "Free camera, stretch aspect & flash removal",
    subtitleAr: "كاميرا حرة وتعديل الأبعاد وإلغاء الفلاش",
    items: [
      "Free Camera",
      "FOV Changer",
      "Stretch Aspect",
      "No Flash",
      "Fly Speed & Freecam FOV",
    ],
  },
  {
    number: "06",
    id: "skins",
    title: "SKIN CUSTOMIZATION",
    titleAr: "تخصيص السكنات",
    subtitle: "136 built-in customization items with instant reset",
    subtitleAr: "١٣٦ عنصر تخصيص شامل الملابس والأقنعة والأسلحة",
    highlight: "136 Customization Items",
    items: [
      "136 Customization Items",
      "34 Outfits",
      "30 Masks",
      "72 Weapon Skins",
      "Hair / Head / Beard / Face Marks",
      "Bags / Keychains / Colors",
      "M / F / Auto / Reset",
    ],
  },
  {
    number: "07",
    id: "settings",
    title: "SETTINGS & PRIVACY",
    titleAr: "الإعدادات والخصوصية",
    subtitle: "Stream-proof mode, configs & instant safe unload",
    subtitleAr: "إخفاء للبث وحفظ الإعدادات وإغلاق آمن",
    items: [
      "Stream Display Settings",
      "Custom Colors",
      "Load / Save Config",
      "Safe Unload",
    ],
  },
];

export interface PricingTier {
  id: string;
  labelEn: string;
  labelAr: string;
  usd: number;
  popular?: boolean;
  tagEn?: string;
  tagAr?: string;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "1d",
    labelEn: "1 Day",
    labelAr: "يوم واحد",
    usd: 5.0,
  },
  {
    id: "7d",
    labelEn: "7 Days",
    labelAr: "٧ أيام",
    usd: 20.0,
    popular: true,
    tagEn: "Most Popular",
    tagAr: "الأكثر طلباً",
  },
  {
    id: "30d",
    labelEn: "30 Days",
    labelAr: "٣٠ يوم",
    usd: 30.0,
  },
  {
    id: "lifetime",
    labelEn: "Lifetime",
    labelAr: "مدى الحياة",
    usd: 65.0,
    tagEn: "Best Value",
    tagAr: "أفضل قيمة",
  },
];

export const SPOOFER_PRICING_TIERS: PricingTier[] = [
  {
    id: "1d",
    labelEn: "1 Day",
    labelAr: "يوم واحد",
    usd: 5.0,
  },
  {
    id: "7d",
    labelEn: "7 Days",
    labelAr: "٧ أيام",
    usd: 20.0,
    popular: true,
    tagEn: "Most Popular",
    tagAr: "الأكثر طلباً",
  },
  {
    id: "30d",
    labelEn: "30 Days",
    labelAr: "٣٠ يوم",
    usd: 35.0,
  },
  {
    id: "lifetime",
    labelEn: "Lifetime",
    labelAr: "مدى الحياة",
    usd: 100.0,
    tagEn: "Best Value",
    tagAr: "أفضل قيمة",
  },
];

export const SPOOFER_PERM_PRICING_TIERS: PricingTier[] = [
  {
    id: "1d",
    labelEn: "1 Day",
    labelAr: "يوم واحد",
    usd: 10.0,
  },
  {
    id: "7d",
    labelEn: "7 Days",
    labelAr: "٧ أيام",
    usd: 30.0,
    popular: true,
    tagEn: "Most Popular",
    tagAr: "الأكثر طلباً",
  },
  {
    id: "30d",
    labelEn: "30 Days",
    labelAr: "٣٠ يوم",
    usd: 60.0,
  },
  {
    id: "lifetime",
    labelEn: "Lifetime",
    labelAr: "مدى الحياة",
    usd: 200.0,
    tagEn: "Best Value",
    tagAr: "أفضل قيمة",
  },
];
