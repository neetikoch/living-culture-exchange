import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/profile/edit", "/write", "/login", "/notifications", "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
