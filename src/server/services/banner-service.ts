import { db } from "@/lib/db";
import { cachedData } from "@/lib/cache";
import { StoreBanner } from "@/types/store";

async function queryActiveBanners(placement = "HERO"): Promise<StoreBanner[]> {
  try {
    const banners = await db.banner.findMany({
      where: {
        placement,
        active: true,
      },
      orderBy: {
        sortOrder: "asc",
      },
    });

    return banners.map((b: any) => ({
      id: b.id,
      placement: b.placement as StoreBanner["placement"],
      heading: b.heading,
      text: b.text,
      ctaLabel: b.ctaLabel,
      ctaUrl: b.ctaUrl,
      desktopImage: b.desktopImage,
      mobileImage: b.mobileImage,
      active: b.active,
      sortOrder: b.sortOrder,
    }));
  } catch (error) {
    console.error("Failed to query active banners:", (error as Error).message);
    return [];
  }
}

export const getActiveBanners = cachedData(
  queryActiveBanners,
  ["store-banners"],
  { tags: ["banners"], revalidate: 300 }
);

async function queryActiveAnnouncement(): Promise<string | null> {
  try {
    const announcement = await db.announcement.findFirst({
      where: {
        active: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return announcement?.text || null;
  } catch (error) {
    console.error("Failed to query active announcement:", (error as Error).message);
    return null;
  }
}

export const getActiveAnnouncement = cachedData(
  queryActiveAnnouncement,
  ["store-announcement"],
  { tags: ["banners"], revalidate: 300 }
);
