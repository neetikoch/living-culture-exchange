"use client";
import { useEffect, useRef, useState } from "react";
import { fetchPostsPage } from "@/lib/posts";
import { sampleStories } from "@/lib/stories";
export default function StoryCards({ category = "All", district = "", limit = 0 }: { category?: string; district?: string; limit?: number }) {
  const [real, setReal] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false); const [loading, setLoading] = useState(true);
  const cursor = useRef<any>(null);
  useEffect(() => {
    fetchPostsPage().then(({ posts, cursor: c, hasMore: more }) => {
      setReal(posts); cursor.current = c; setHasMore(more); setLoading(false);
    }).catch(() => setLoading(false));
  }, []);
  const loadMore = async () => {
    if (loadingMore || !cursor.current) return;
    setLoadingMore(true);
    try {
      const { posts, cursor: c, hasMore: more } = await fetchPostsPage(cursor.current);
      setReal((prev) => [...prev, ...posts]); cursor.current = c; setHasMore(more);
    } catch {}
    setLoadingMore(false);
  };
  const all = [...real.map((p) => ({ ...p, excerpt: (p.body || "").slice(0, 120), image: p.image || "/posters/stories.jpg" })), ...sampleStories];
  let shown = all.filter((s: any) => (category === "All" || s.category === category) && `${s.title} ${s.village} ${s.district} ${s.author}`.toLowerCase().includes(district.toLowerCase()));
  if (limit) shown = shown.slice(0, limit);
  if (loading && !real.length) return (<div className="grid grid-cols-2 gap-3 md:gap-5 md:grid-cols-4">{[1,2,3,4].map((i) => (<div key={i} className="liquid-glass overflow-hidden"><span className="skeleton block h-28 w-full sm:h-40 lg:h-44" /><div className="p-3 md:p-5"><span className="skeleton block h-3 w-20 rounded-full" /><span className="skeleton mt-3 block h-5 w-full rounded-full" /><span className="skeleton mt-2 block h-3 w-3/4 rounded-full" /></div></div>))}</div>);
  if (!shown.length) return <div className="liquid-glass mx-auto mt-12 max-w-md p-8 text-center"><p className="font-display text-2xl">No stories here yet</p><p className="mt-2 text-sm text-cream/75">Be the first to share your village story.</p><a href="/write" className="btn-outline neon-login mt-5 inline-block bg-black/40">Write a Story</a></div>;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:gap-5 md:grid-cols-4">
        {shown.map((s: any) => (
          <a key={s.id} href={`/stories/${s.id}`} className="liquid-glass neon-card block overflow-hidden">
            <img loading="lazy" decoding="async" src={s.image} alt={s.title} className="h-28 w-full object-cover sm:h-40 lg:h-44" />
            <div className="p-3 md:p-5">
              <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{s.category} · {s.village}, {s.district}</p>
              <h2 className="mt-2 font-display text-base leading-snug md:text-2xl">{s.title}</h2>
              <p className="mt-2 line-clamp-3 text-xs text-cream/75 md:text-sm">{s.excerpt}</p>
              <p className="mt-4 text-xs text-lantern">by {s.author}</p>
            </div>
          </a>
        ))}
      </div>
      {hasMore && !limit && (
        <div className="mt-8 text-center">
          <button type="button" disabled={loadingMore} onClick={loadMore} className="btn-outline neon-login">
            {loadingMore ? "Loading..." : "Show More Stories"}
          </button>
        </div>
      )}
    </>
  );
}
