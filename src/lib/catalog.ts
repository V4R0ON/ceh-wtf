import {
  PRICING_TIERS,
  SPOOFER_PRICING_TIERS,
  SPOOFER_PERM_PRICING_TIERS,
  PricingTier,
} from "@/data/cheatData";

export interface CatalogEntry {
  id: string;
  productName: string;
  tierLabelEn: string;
  tierLabelAr: string;
  usd: number;
}

const buildEntries = (
  prefix: "cheat" | "spoofer_temp" | "spoofer_perm",
  productName: string,
  tiers: PricingTier[]
): CatalogEntry[] =>
  tiers.map((t) => ({
    id: `${prefix}-${t.id}`,
    productName,
    tierLabelEn: t.labelEn,
    tierLabelAr: t.labelAr,
    usd: t.usd,
  }));

const CATALOG_MAP = new Map<string, CatalogEntry>(
  [
    ...buildEntries("cheat", "Viagra Cheat — Robrun", PRICING_TIERS),
    ...buildEntries("spoofer_temp", "Viagra Spoofer Temp", SPOOFER_PRICING_TIERS),
    ...buildEntries("spoofer_perm", "Viagra Spoofer Perm", SPOOFER_PERM_PRICING_TIERS),
  ].map((entry) => [entry.id, entry])
);

export const MAX_ORDER_LINE_ITEMS = 20;
export const MAX_ITEM_QUANTITY = 1_000_000_000;
export const MAX_ORDER_TOTAL_USD = 999_999_999_999.99;

export interface ValidatedOrderItem extends CatalogEntry {
  quantity: number;
}

export function validateAndPriceCartItems(rawItems: unknown):
  | { ok: true; items: ValidatedOrderItem[]; totalUsd: number }
  | { ok: false; error: string } {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: "Cart is empty." };
  }
  if (rawItems.length > MAX_ORDER_LINE_ITEMS) {
    return { ok: false, error: "Too many items in one order." };
  }

  const aggregated = new Map<string, number>();

  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") {
      return { ok: false, error: "Invalid cart item." };
    }
    const id = String((raw as { id?: unknown }).id || "");
    const entry = CATALOG_MAP.get(id);
    if (!entry) {
      return { ok: false, error: `Unknown product plan: ${id.slice(0, 40)}` };
    }
    const qtyRaw = Number((raw as { quantity?: unknown }).quantity);
    if (!Number.isSafeInteger(qtyRaw) || qtyRaw < 1 || qtyRaw > MAX_ITEM_QUANTITY) {
      return { ok: false, error: "Invalid item quantity." };
    }
    const prev = aggregated.get(id) || 0;
    const next = prev + qtyRaw;
    if (next > MAX_ITEM_QUANTITY) {
      return { ok: false, error: "Item quantity exceeds maximum limit." };
    }
    aggregated.set(id, next);
  }

  const items: ValidatedOrderItem[] = [];
  let totalUsd = 0;

  for (const [id, quantity] of aggregated.entries()) {
    const entry = CATALOG_MAP.get(id)!;
    items.push({ ...entry, quantity });
    totalUsd += entry.usd * quantity;
  }

  totalUsd = Math.round(totalUsd * 100) / 100;
  if (!Number.isFinite(totalUsd) || totalUsd <= 0 || totalUsd > MAX_ORDER_TOTAL_USD) {
    return { ok: false, error: "Order total is out of allowed range." };
  }

  return { ok: true, items, totalUsd };
}

const TIER_RANK: Record<string, { rank: number; unit: "days" | "lifetime"; duration: number }> = {
  "1d": { rank: 1, unit: "days", duration: 1 },
  "7d": { rank: 2, unit: "days", duration: 7 },
  "30d": { rank: 3, unit: "days", duration: 30 },
  lifetime: { rank: 4, unit: "lifetime", duration: 1 },
};

export function resolveOrderKeyPlan(itemsJson: string): {
  unit: "days" | "lifetime";
  duration: number;
} | null {
  try {
    const parsed = JSON.parse(itemsJson);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    let best: { rank: number; unit: "days" | "lifetime"; duration: number } | null = null;
    for (const item of parsed) {
      const id = String((item as { id?: unknown })?.id || "");
      const suffix = id.includes("-") ? id.split("-").slice(1).join("-") : "";
      const info = TIER_RANK[suffix];
      if (info && (!best || info.rank > best.rank)) {
        best = info;
      }
    }
    return best ? { unit: best.unit, duration: best.duration } : null;
  } catch {
    return null;
  }
}
