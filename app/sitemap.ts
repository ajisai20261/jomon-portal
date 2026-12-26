import { MetadataRoute } from "next";
import fs from "fs";
import path from "path";
import { PREFECTURES } from "./data/prefectures";

export const dynamic = "force-dynamic";

const BASE_URL = "https://www.jomon-portal.jp";

function loadFacilities(): Array<{ id: string }> {
  const prodPath = "/root/jomon-portal/app/data/facilities.json";
  const targetPath = fs.existsSync(prodPath)
    ? prodPath
    : path.join(process.cwd(), "app", "data", "facilities.json");
  const content = fs.readFileSync(targetPath, "utf-8");
  return JSON.parse(content);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/events`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/news`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/survivor`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/survivor/guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/history`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/dogu`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/map`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/stamps`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/list`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/pref`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/courses`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/special/new-year`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const prefPages: MetadataRoute.Sitemap = PREFECTURES.map((p) => ({
    url: `${BASE_URL}/pref/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  try {
    const facilitiesData = loadFacilities();
    const facilityPages: MetadataRoute.Sitemap = facilitiesData.map((f) => ({
      url: `${BASE_URL}/facility/${f.id}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
    return [...staticPages, ...prefPages, ...facilityPages];
  } catch (error) {
    console.error("[sitemap] Error reading facilities:", error);
    return [...staticPages, ...prefPages];
  }
}
