import { db } from "@/lib/db";
import { cachedData, invalidateCacheTag } from "@/lib/cache";
import { StoreSettings, PublicStoreSettings } from "@/types/store";

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: "Khelna Bazar",
  legalName: "Khelna Bazar",
  hotline: process.env.STORE_HOTLINE || "01712-039707",
  supportEmail: process.env.STORE_EMAIL || "",
  address: process.env.STORE_ADDRESS || "",
  tradeLicense: process.env.STORE_TRADE_LICENSE || "",
  binNumber: process.env.STORE_BIN || "",
  tinNumber: process.env.STORE_TIN || "",
  insideDhakaRate: null,
  outsideDhakaRate: null,
  expressDhakaRate: null,
  freeShippingThreshold: null,
  giftWrapFee: null,
  shippingConfigured: false,
  announcementText: "Welcome to Khelna Bazar — Quality toys for play, learning, and thoughtful gifting.",
  announcementActive: false,
  enableCod: true,
  enableBkash: true,
  enableNagad: true,
  bkashMerchantNumber: "01712039707",
  nagadMerchantNumber: "01712039707",
  maintenanceMode: false,
  facebookUrl: "",
  instagramUrl: "",
  youtubeUrl: "",
  tiktokUrl: "",
};

const SETTINGS_KEY = "store_general_settings";

/**
 * Retrieves store settings from the database.
 * Falls back to DEFAULT_STORE_SETTINGS if settings have not been initialized yet.
 */
async function loadStoreSettings(): Promise<StoreSettings> {
  try {
    const settingRecord = await db.setting.findUnique({
      where: { key: SETTINGS_KEY },
    });

    if (settingRecord && settingRecord.value && typeof settingRecord.value === "object") {
      const dbValues = settingRecord.value as Record<string, unknown>;
      return {
        ...DEFAULT_STORE_SETTINGS,
        ...dbValues,
        insideDhakaRate: typeof dbValues.insideDhakaRate === "number" ? dbValues.insideDhakaRate : null,
        outsideDhakaRate: typeof dbValues.outsideDhakaRate === "number" ? dbValues.outsideDhakaRate : null,
        expressDhakaRate: typeof dbValues.expressDhakaRate === "number" ? dbValues.expressDhakaRate : null,
        freeShippingThreshold: typeof dbValues.freeShippingThreshold === "number" ? dbValues.freeShippingThreshold : null,
        giftWrapFee: typeof dbValues.giftWrapFee === "number" ? dbValues.giftWrapFee : null,
        shippingConfigured: typeof dbValues.shippingConfigured === "boolean" 
          ? dbValues.shippingConfigured 
          : (typeof dbValues.insideDhakaRate === "number" && typeof dbValues.outsideDhakaRate === "number"),
      } as StoreSettings;
    }
  } catch (error) {
    console.error("Failed to read settings from database:", (error as Error).message);
  }

  return DEFAULT_STORE_SETTINGS;
}

export const getStoreSettings = cachedData(
  loadStoreSettings,
  ["store-settings"],
  { tags: ["settings"], revalidate: 300 }
);

/**
 * Retrieves public safe subset of store settings for customer storefront.
 * Excludes sensitive fields and internal configurations.
 */
export async function getPublicStoreSettings(): Promise<PublicStoreSettings> {
  const full = await getStoreSettings();
  return {
    storeName: full.storeName,
    legalName: full.legalName,
    hotline: full.hotline,
    insideDhakaRate: full.insideDhakaRate,
    outsideDhakaRate: full.outsideDhakaRate,
    expressDhakaRate: full.expressDhakaRate,
    freeShippingThreshold: full.freeShippingThreshold,
    giftWrapFee: full.giftWrapFee,
    shippingConfigured: full.shippingConfigured,
    announcementText: full.announcementText,
    announcementActive: full.announcementActive,
    enableCod: full.enableCod,
    enableBkash: full.enableBkash,
    enableNagad: full.enableNagad,
    bkashMerchantNumber: full.bkashMerchantNumber,
    nagadMerchantNumber: full.nagadMerchantNumber,
    maintenanceMode: full.maintenanceMode,
  };
}

/**
 * Updates store settings in the database.
 */
export async function updateStoreSettings(updates: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoreSettings();
  
  // Calculate if shipping is configured based on inside & outside rates
  const newInside = updates.insideDhakaRate !== undefined ? updates.insideDhakaRate : current.insideDhakaRate;
  const newOutside = updates.outsideDhakaRate !== undefined ? updates.outsideDhakaRate : current.outsideDhakaRate;
  const shippingConfigured = newInside !== null && newOutside !== null;

  const merged: StoreSettings = {
    ...current,
    ...updates,
    shippingConfigured,
  };

  await db.setting.upsert({
    where: { key: SETTINGS_KEY },
    update: {
      value: merged as unknown as object,
    },
    create: {
      key: SETTINGS_KEY,
      value: merged as unknown as object,
    },
  });

  invalidateCacheTag("settings");

  return merged;
}

export interface DeliveryQuote {
  status: "CONFIRMED" | "NEEDS_CONFIRMATION";
  fee: number | null;
  reason?: string;
}

/**
 * Authoritative Delivery Quote Engine
 * Returns confirmed rate or explicit confirmation requirement for unconfigured rates.
 */
export async function getDeliveryQuote(
  zone: "inside_dhaka" | "outside_dhaka" | "express_dhaka" | string,
  subtotal: number
): Promise<DeliveryQuote> {
  const settings = await getStoreSettings();
  const zoneNormalized = (zone || "").toLowerCase();

  const isExpress = zoneNormalized.includes("express");
  const isInside =
    !isExpress &&
    (zoneNormalized === "inside_dhaka" ||
      zoneNormalized.includes("inside") ||
      zoneNormalized.includes("dhaka city") ||
      zoneNormalized === "dhaka");

  let rate: number | null = null;
  if (isExpress) {
    rate = settings.expressDhakaRate;
  } else if (isInside) {
    rate = settings.insideDhakaRate;
  } else {
    rate = settings.outsideDhakaRate;
  }

  const hotline = settings.hotline || "01712-039707";

  if (rate === null || rate === undefined) {
    return {
      status: "NEEDS_CONFIRMATION",
      fee: null,
      reason: `Delivery rate for this location is not configured yet. Please contact support via Call/WhatsApp ${hotline}.`,
    };
  }

  if (
    !isExpress &&
    settings.freeShippingThreshold !== null &&
    settings.freeShippingThreshold !== undefined &&
    settings.freeShippingThreshold > 0 &&
    subtotal >= settings.freeShippingThreshold
  ) {
    return {
      status: "CONFIRMED",
      fee: 0,
      reason: "Free shipping threshold met",
    };
  }

  return {
    status: "CONFIRMED",
    fee: rate,
  };
}

