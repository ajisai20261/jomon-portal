import { MetadataRoute } from "next";
import { PREFECTURES } from "./data/prefectures";
import { getFacilitiesCached, getFacilitiesLastModified } from "./_lib/serverData";

export const dynamic = "force-dynamic";

const BASE_URL = "https://www.jomon-portal.jp";

export default function sitemap(): MetadataRoute.Sitemap {
  const dataLastMod = getFacilitiesLastModified();
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: dataLastMod,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/events`,
      lastModified: dataLastMod,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/news`,
      lastModified: dataLastMod,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/survivor`,
      lastModified: dataLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/survivor/guide`,
      lastModified: dataLastMod,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/history`,
      lastModified: dataLastMod,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/dogu`,
      lastModified: dataLastMod,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/map`,
      lastModified: dataLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/stamps`,
      lastModified: dataLastMod,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/guide`,
      lastModified: dataLastMod,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/list`,
      lastModified: dataLastMod,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/pref`,
      lastModified: dataLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/courses`,
      lastModified: dataLastMod,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/special/new-year`,
      lastModified: dataLastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: dataLastMod,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/privacy-policy`,
      lastModified: dataLastMod,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const prefPages: MetadataRoute.Sitemap = PREFECTURES.map((p) => ({
    url: `${BASE_URL}/pref/${p.slug}`,
    lastModified: dataLastMod,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  try {
    const facilitiesData = getFacilitiesCached<{ id: string; facilityType?: string }>();
    const facilityPages: MetadataRoute.Sitemap = facilitiesData.map((f) => {
      const isArchive = f.facilityType === "archive";
      return {
        url: `${BASE_URL}/facility/${f.id}`,
        lastModified: dataLastMod,
        changeFrequency: isArchive ? "monthly" : "weekly",
        priority: isArchive ? 0.5 : 0.8,
      };
    });
    return [...staticPages, ...prefPages, ...facilityPages];
  } catch (error) {
    console.error("[sitemap] Error reading facilities:", error);
    return [...staticPages, ...prefPages];
  }
}
