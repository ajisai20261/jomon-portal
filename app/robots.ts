import { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/og/", "/api/v1/"],
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: "https://www.jomon-portal.jp/sitemap.xml",
    host: "https://www.jomon-portal.jp",
  };
}
