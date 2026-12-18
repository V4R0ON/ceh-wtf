export interface CountryCurrency {
  code: string; // ISO country code
  currency: string; // ISO 4217
  symbol: string;
  flag: string;
  nameEn: string;
  nameAr: string;
  region: "arab" | "global";
}

export const COUNTRIES: CountryCurrency[] = [
  { code: "EG", currency: "EGP", symbol: "EGP", flag: "🇪🇬", nameEn: "Egypt", nameAr: "مصر", region: "arab" },
  { code: "US", currency: "USD", symbol: "$", flag: "🇺🇸", nameEn: "United States", nameAr: "أمريكا", region: "global" },
  { code: "SA", currency: "SAR", symbol: "SAR", flag: "🇸🇦", nameEn: "Saudi Arabia", nameAr: "السعودية", region: "arab" },
  { code: "AE", currency: "AED", symbol: "AED", flag: "🇦🇪", nameEn: "UAE", nameAr: "الإمارات", region: "arab" },
  { code: "KW", currency: "KWD", symbol: "KWD", flag: "🇰🇼", nameEn: "Kuwait", nameAr: "الكويت", region: "arab" },
  { code: "QA", currency: "QAR", symbol: "QAR", flag: "🇶🇦", nameEn: "Qatar", nameAr: "قطر", region: "arab" },
  { code: "BH", currency: "BHD", symbol: "BHD", flag: "🇧🇭", nameEn: "Bahrain", nameAr: "البحرين", region: "arab" },
  { code: "OM", currency: "OMR", symbol: "OMR", flag: "🇴🇲", nameEn: "Oman", nameAr: "عُمان", region: "arab" },
  { code: "JO", currency: "JOD", symbol: "JOD", flag: "🇯🇴", nameEn: "Jordan", nameAr: "الأردن", region: "arab" },
  { code: "IQ", currency: "IQD", symbol: "IQD", flag: "🇮🇶", nameEn: "Iraq", nameAr: "العراق", region: "arab" },
  { code: "MA", currency: "MAD", symbol: "MAD", flag: "🇲🇦", nameEn: "Morocco", nameAr: "المغرب", region: "arab" },
  { code: "DZ", currency: "DZD", symbol: "DZD", flag: "🇩🇿", nameEn: "Algeria", nameAr: "الجزائر", region: "arab" },
  { code: "TN", currency: "TND", symbol: "TND", flag: "🇹🇳", nameEn: "Tunisia", nameAr: "تونس", region: "arab" },
  { code: "LY", currency: "LYD", symbol: "LYD", flag: "🇱🇾", nameEn: "Libya", nameAr: "ليبيا", region: "arab" },
  { code: "EU", currency: "EUR", symbol: "€", flag: "🇪🇺", nameEn: "Eurozone", nameAr: "أوروبا", region: "global" },
  { code: "GB", currency: "GBP", symbol: "£", flag: "🇬🇧", nameEn: "United Kingdom", nameAr: "بريطانيا", region: "global" },
  { code: "TR", currency: "TRY", symbol: "₺", flag: "🇹🇷", nameEn: "Turkey", nameAr: "تركيا", region: "global" },
  { code: "CA", currency: "CAD", symbol: "CA$", flag: "🇨🇦", nameEn: "Canada", nameAr: "كندا", region: "global" },
  { code: "AU", currency: "AUD", symbol: "A$", flag: "🇦🇺", nameEn: "Australia", nameAr: "أستراليا", region: "global" },
  { code: "BR", currency: "BRL", symbol: "R$", flag: "🇧🇷", nameEn: "Brazil", nameAr: "البرازيل", region: "global" },
  { code: "IN", currency: "INR", symbol: "₹", flag: "🇮🇳", nameEn: "India", nameAr: "الهند", region: "global" },
  { code: "JP", currency: "JPY", symbol: "¥", flag: "🇯🇵", nameEn: "Japan", nameAr: "اليابان", region: "global" },
  { code: "KR", currency: "KRW", symbol: "₩", flag: "🇰🇷", nameEn: "South Korea", nameAr: "كوريا الجنوبية", region: "global" },
  { code: "RU", currency: "RUB", symbol: "₽", flag: "🇷🇺", nameEn: "Russia", nameAr: "روسيا", region: "global" },
  { code: "MX", currency: "MXN", symbol: "MX$", flag: "🇲🇽", nameEn: "Mexico", nameAr: "المكسيك", region: "global" },
  { code: "MY", currency: "MYR", symbol: "RM", flag: "🇲🇾", nameEn: "Malaysia", nameAr: "ماليزيا", region: "global" },
  { code: "ID", currency: "IDR", symbol: "Rp", flag: "🇮🇩", nameEn: "Indonesia", nameAr: "إندونيسيا", region: "global" },
  { code: "PH", currency: "PHP", symbol: "₱", flag: "🇵🇭", nameEn: "Philippines", nameAr: "الفلبين", region: "global" },
];

export const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  EGP: 50.5,
  SAR: 3.75,
  AED: 3.6725,
  KWD: 0.308,
  QAR: 3.64,
  BHD: 0.376,
  OMR: 0.3845,
  JOD: 0.709,
  IQD: 1310,
  MAD: 9.95,
  DZD: 134.5,
  TND: 3.12,
  LYD: 4.88,
  EUR: 0.92,
  GBP: 0.79,
  TRY: 36.2,
  CAD: 1.43,
  AUD: 1.58,
  BRL: 5.85,
  INR: 86.5,
  JPY: 152.0,
  KRW: 1445,
  RUB: 92.5,
  MXN: 20.4,
  MYR: 4.44,
  IDR: 16250,
  PHP: 58.1,
};

export interface ExchangeRatesResult {
  rates: Record<string, number>;
  updatedAt: string;
  isLive: boolean;
}

export async function fetchUsdRates(): Promise<ExchangeRatesResult> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch exchange rates");
    const data = await res.json();
    if (data && data.result === "success" && data.rates) {
      return {
        rates: data.rates,
        updatedAt: data.time_last_update_utc
          ? new Date(data.time_last_update_utc).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "Today",
        isLive: true,
      };
    }
    throw new Error("Invalid exchange rate payload");
  } catch {
    return {
      rates: FALLBACK_RATES,
      updatedAt: "Cached Rate",
      isLive: false,
    };
  }
}

export function formatConvertedPrice(
  usdAmount: number,
  currency: string,
  rate: number
): string {
  const value = usdAmount * rate;
  // Currencies with high nominal values (IQD, IDR, KRW, JPY)
  if (["IQD", "IDR", "KRW", "JPY"].includes(currency)) {
    return Math.round(value).toLocaleString("en-US");
  }
  // 3-decimal dinar currencies (KWD, BHD, OMR, JOD, TND)
  if (["KWD", "BHD", "OMR", "JOD", "TND"].includes(currency)) {
    return value.toFixed(2);
  }
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
