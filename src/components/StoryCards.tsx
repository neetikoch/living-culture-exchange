"use client";
import { useEffect, useState } from "react";
import { fetchPosts } from "@/lib/posts";
import { sampleStories } from "@/lib/stories";
export default function StoryCards({ category = "All", district = "", limit = 0 }: { category?: string; district?: string; limit?: number }) {
  const [real, setReal] = useState<any[]>([]);
  useEffect(() => { fetchPosts().then(setReal).catch(() => {}); }, []);
  const all = [...real.map((p) => ({ ...p, excerpt: (p.body || "").slice(0, 120), image: p.image || "/posters/stories.jpg" })), ...sampleStories];
  let shown = all.filter((s: any) => (category === "All" || s.category === category) && (s.district || "").toLowerCase().includes(district.toLowerCase()));
  if (limit) shown = shown.slice(0, limit);
  if (!shown.length) return <p className="mt-12 text-center text-cream/75">No stories here yet. Be the first to write one.</p>;
  return (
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
  );
}
