import type { Metadata } from "next";
import StoryClient from "./StoryClient";
import { cache } from "react";
import { sampleStories } from "@/lib/stories";
import { fetchPostSeo, fetchCommentsSeo, fetchStoryExtras, excerpt, SITE_URL, SITE_NAME, OG_IMAGE } from "@/lib/seo";

export const instant = false;

const storyData = cache(async (id: string) => {
  const sample = sampleStories.find((s) => s.id === id);
  if (sample) {
    return {
      title: sample.title, body: sample.excerpt, image: sample.image,
      author: sample.author, village: sample.village, district: sample.district,
      category: sample.category, hidden: false, deleted: false, createdAt: undefined as string | undefined,
    };
  }
  const p = await fetchPostSeo(id);
  if (!p) return null;
  return { ...p, createdAt: typeof p.createdAt === "string" ? p.createdAt : undefined };
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const story = await storyData(id).catch(() => null);
  if (!story || story.hidden || story.deleted) {
    return { title: "Story", robots: { index: false, follow: false } };
  }
  const desc = excerpt(story.body || `${story.category} story from ${story.village}, ${story.district}.`);
  const image = story.image && /^https?:\/\//.test(story.image) ? story.image : story.image?.startsWith("/") ? story.image : OG_IMAGE;
  const url = `/stories/${id}`;
  return {
    title: story.title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      type: "article", siteName: SITE_NAME, title: story.title, description: desc, url,
      images: [{ url: image, alt: story.title }],
      authors: story.author ? [story.author] : undefined,
    },
    twitter: { card: "summary_large_image", title: story.title, description: desc, images: [image] },
  };
}

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const story = await storyData(id).catch(() => null); const extras = story ? await fetchStoryExtras(id, (story as any).authorId).catch(() => null) : null; const initialComments = extras?.comments ?? null;
  const jsonLd = story && !story.hidden && !story.deleted ? {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: excerpt(story.body || "", 300),
    author: story.author ? { "@type": "Person", name: story.author } : undefined,
    datePublished: story.createdAt,
    image: story.image && /^https?:\/\//.test(story.image) ? story.image : `${SITE_URL}${OG_IMAGE}`,
    mainEntityOfPage: `${SITE_URL}/stories/${id}`,
    publisher: { "@type": "Organization", name: SITE_NAME },
  } : null;
  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
      <StoryClient id={id} initialComments={initialComments as any} initialStory={story && !story.hidden && !story.deleted ? { ...story, authorPhoto: extras?.authorPhoto || (story as any).authorPhoto || "", loveCount: extras?.loveCount, excerpt: story.body, image: story.image || "/posters/stories.jpg" } : null} />
    </>
  );
}
