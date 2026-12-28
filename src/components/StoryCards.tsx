"use client";
import { useEffect, useRef, useState } from "react";
import { fetchPosts } from "@/lib/posts";
import { loadAllProfiles } from "@/lib/profile";
import { sampleStories } from "@/lib/stories";

type Props = {
  category?: string;
  query?: string;
  village?: string;
  district?: string;
  limit?: number;
  filtering?: boolean;
  onClearFilters?: () => void;
  onOptions?: (villages: string[], districts: string[]) => void;
  initialReal?: any[];
  initialUsernames?: Record<string, string>;
};
export const cleanPlace = (v: string) => (v || "").trim().replace(/[,.;]+$/, "").replace(/\s+/g, " ").trim();

const uniqueSorted = (values: string[]) => {
  const seen = new Map<string, string>();
  values.forEach((v) => {
    const clean = cleanPlace(v);
    if (clean && !seen.has(clean.toLowerCase())) seen.set(clean.toLowerCase(), clean);
  });
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
};

export default function StoryCards({ category = "All", query = "", village = "", district = "", limit = 0, filtering = false, onClearFilters, onOptions, initialReal, initialUsernames }: Props) {
  const [real, setReal] = useState<any[]>(initialReal || []);
  const [usernames, setUsernames] = useState<Record<string, string>>(initialUsernames || {});
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false); const [loading, setLoading] = useState(!initialReal);
  const cursor = useRef<any>(null);
  useEffect(() => {
    // Refresh in the background; server-rendered stories stay on screen
    // meanwhile, so nothing flips or blanks out. All 100 latest stories
    // load at once so search/filter options include every village.
    fetchPosts().then((posts) => { setReal(posts); setLoading(false); }).catch(() => setLoading(false));
    loadAllProfiles().then((profiles) => {
      const map: Record<string, string> = {};
      Object.entries(profiles).forEach(([uid, pr]) => { if (pr.username) map[uid] = pr.username; });
      if (Object.keys(map).length) setUsernames(map);
    }).catch(() => {});
  }, []);
  const loadMore = async () => {};
  const all = [...real.map((p) => ({ ...p, excerpt: (p.body || "").length > 120 ? (p.body || "").slice(0, 117).replace(/\s+\S*$/, "") + "…" : (p.body || ""), image: p.image || "/posters/stories.jpg" })), ...sampleStories];
  const optionsKey = all.map((s: any) => `${s.village}|${s.district}`).join(";");
  const optionsRef = useRef("");
  useEffect(() => {
    if (!onOptions || optionsRef.current === optionsKey) return;
    optionsRef.current = optionsKey;
    onOptions(uniqueSorted(all.map((s: any) => s.village)), uniqueSorted(all.map((s: any) => s.district)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionsKey, onOptions]);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let shown = all.filter((s: any) => {
    if (category !== "All" && s.category !== category) return false;
    if (village && cleanPlace(s.village).toLowerCase() !== cleanPlace(village).toLowerCase()) return false;
    if (district && cleanPlace(s.district).toLowerCase() !== cleanPlace(district).toLowerCase()) return false;
    if (!words.length) return true;
    const haystack = `${s.title} ${s.village} ${s.district} ${s.author} ${s.category} ${s.excerpt || ""} ${s.body || ""}`.toLowerCase();
    return words.some((w) => haystack.includes(w));
  });
  if (words.length > 1) shown = [...shown].sort((a: any, b: any) => {
    const score = (s: any) => { const t = (s.title || "").toLowerCase(); const h = `${s.title} ${s.village} ${s.district} ${s.author} ${s.category} ${s.excerpt || ""} ${s.body || ""}`.toLowerCase(); return words.reduce((n, w) => n + (t.includes(w) ? 10 : h.includes(w) ? 1 : 0), 0) + (t.includes(words.join(" ")) ? 100 : 0); };
    return score(b) - score(a);
  });
  const total = shown.length;
  if (limit) shown = shown.slice(0, limit);
  if (loading && !real.length) return (<div className="grid grid-cols-2 gap-3 md:gap-5 md:grid-cols-4">{[1,2,3,4].map((i) => (<div key={i} className="liquid-glass overflow-hidden"><span className="skeleton block h-28 w-full sm:h-40 lg:h-44" /><div className="p-3 md:p-5"><span className="skeleton block h-3 w-20 rounded-full" /><span className="skeleton mt-3 block h-5 w-full rounded-full" /><span className="skeleton mt-2 block h-3 w-3/4 rounded-full" /></div></div>))}</div>);
  if (!shown.length) return (
    <div className="liquid-glass mx-auto mt-12 max-w-md p-8 text-center">
      <p className="font-display text-2xl">{filtering ? "No stories match your search" : "No stories here yet"}</p>
      <p className="mt-2 text-sm text-cream/75">{filtering ? "Try a different word, village, district or category." : "Be the first to share your village story."}</p>
      {filtering && onClearFilters
        ? <button type="button" onClick={onClearFilters} className="btn-outline neon-login mt-5 inline-block bg-black/40">Clear filters</button>
        : <a href="/write" className="btn-outline neon-login mt-5 inline-block bg-black/40">Write a Story</a>}
      {hasMore && !limit && (
        <div className="mt-4">
          <button type="button" disabled={loadingMore} onClick={loadMore} className="btn-outline neon-login">
            {loadingMore ? "Loading..." : "Show More Stories"}
          </button>
        </div>
      )}
    </div>
  );
  return (
    <>
      {!limit && <p className="mb-5 text-center text-xs uppercase tracking-[0.3em] text-cream/70">{total} {total === 1 ? "story" : "stories"}{filtering ? " found" : ""}</p>}
      <div className="grid grid-cols-2 gap-3 md:gap-5 md:grid-cols-4">
        {shown.map((s: any) => (
          <a key={s.id} href={`/stories/${s.id}`} className="liquid-glass neon-card block overflow-hidden">
            <img loading="lazy" decoding="async" src={s.image} alt={s.title} className="h-28 w-full object-cover sm:h-40 lg:h-44" />
            <div className="p-3 md:p-5">
              <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{s.category}{[cleanPlace(s.village), cleanPlace(s.district)].filter(Boolean).length ? ` · ${[cleanPlace(s.village), cleanPlace(s.district)].filter(Boolean).join(", ")}` : ""}</p>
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
