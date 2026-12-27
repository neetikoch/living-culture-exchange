import type { MetadataRoute } from "next";
import { SITE_URL, fetchAllPostsSeo, fetchAllProfilesSeo } from "@/lib/seo";
import { sampleStories } from "@/lib/stories";


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/stories`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/events`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/festival`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/food`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/dress`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/tradition`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/people`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/rules`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];
  const [posts, profiles] = await Promise.all([
    fetchAllPostsSeo().catch(() => []),
    fetchAllProfilesSeo().catch(() => []),
  ]);
  const storyPages: MetadataRoute.Sitemap = [
    ...sampleStories.map((s) => ({
      url: `${SITE_URL}/stories/${s.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6,
    })),
    ...posts
      .filter((p) => p.title && !p.hidden && !p.deleted)
      .map((p) => ({
        url: `${SITE_URL}/stories/${p.id}`,
        lastModified: p.updateTime ? new Date(p.updateTime) : now,
        changeFrequency: "weekly" as const, priority: 0.8,
      })),
  ];
  const peoplePages: MetadataRoute.Sitemap = profiles
    .filter((p) => p.name)
    .map((p) => ({
      url: `${SITE_URL}/people/${p.id}`,
      lastModified: p.updateTime ? new Date(p.updateTime) : now,
      changeFrequency: "weekly" as const, priority: 0.5,
    }));
  return [...staticPages, ...storyPages, ...peoplePages];
}
