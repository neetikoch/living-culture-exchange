"use client";
export const instant = false;
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { sampleStories } from "@/lib/stories";
import { fetchPosts } from "@/lib/posts";
import PageVideo from "@/components/PageVideo";
export default function StoryPage() {
  const { id } = useParams<{ id: string }>();
  const [story, setStory] = useState<any>(sampleStories.find((s) => s.id === id) || null);
  const [loading, setLoading] = useState(!story);
  useEffect(() => {
    if (story) return;
    fetchPosts().then((posts) => {
      const p = posts.find((x) => x.id === id);
      if (p) setStory({ ...p, excerpt: p.body, image: p.image || "/posters/stories.jpg" });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);
  return (
    <main className="relative min-h-screen px-6 pb-28 pt-28">
      <PageVideo name="stories" />
      {loading && <p className="text-center text-cream/80">Loading story...</p>}
      {!loading && !story && <p className="text-center text-cream/80">Story not found. <a className="text-glow underline" href="/stories">Back to Stories</a></p>}
      {story && (
        <article className="liquid-glass relative mx-auto max-w-3xl overflow-hidden">
          <img src={story.image} alt={story.title} className="h-72 w-full object-cover" />
          <div className="p-6 md:p-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{story.category} · {story.village}, {story.district}</p>
            <h1 className="gold-text neon-heading mt-3 font-display text-4xl leading-tight md:text-5xl">{story.title}</h1>
            <p className="mt-3 text-sm text-lantern">by {story.author}</p>
            <p className="mt-6 whitespace-pre-wrap text-lg leading-relaxed text-cream/85">{story.excerpt}</p>
            <a href="/stories" className="btn-outline neon-login mt-10 inline-block">Back to Stories</a>
          </div>
        </article>
      )}
    </main>
  );
}
