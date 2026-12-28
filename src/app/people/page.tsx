"use client";
import { useEffect, useState } from "react";
import { fetchPosts, fetchFollows, toggleFollow } from "@/lib/posts";
import { loadAllProfiles } from "@/lib/profile";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";

type Person = { id: string; name: string; username: string; village: string; district: string; stories: number; photo: string };

export default function PeoplePage() {
  const [query, setQuery] = useState(""); const [debounced, setDebounced] = useState("");
  useEffect(() => { const t = setTimeout(() => setDebounced(query), 300); return () => clearTimeout(t); }, [query]);
  const [people, setPeople] = useState<Person[]>([]); const [loading, setLoading] = useState(true); const [me, setMe] = useState(""); const [follows, setFollows] = useState<any[]>([]);
  useEffect(() => watchUser((u) => setMe(u?.uid || "")), []);
  useEffect(() => { fetchFollows().then(setFollows).catch(() => {}); }, []);
  useEffect(() => { Promise.allSettled([fetchPosts(), loadAllProfiles()]).then(([a, b]) => { const posts = a.status === "fulfilled" ? a.value : []; const profiles = b.status === "fulfilled" ? b.value : {};
    const map = new Map<string, Person>();
    posts.forEach((post) => { const cur = map.get(post.authorId); if (cur) cur.stories++; else map.set(post.authorId, { id: post.authorId, name: post.author, username: "", village: post.village, district: post.district, stories: 1, photo: post.authorPhoto }); });
    Object.entries(profiles).forEach(([id, pr]) => { const cur = map.get(id); if (cur) { cur.name = pr.name || cur.name; cur.village = pr.village || cur.village; cur.district = pr.district || cur.district; cur.photo = pr.photo || cur.photo; cur.username = pr.username || cur.username; } else if (pr.name) map.set(id, { id, name: pr.name, username: pr.username || "", village: pr.village || "", district: pr.district || "", stories: 0, photo: pr.photo || "" }); });
    setPeople([...map.values()]); setLoading(false);
  }); }, []);
  const words = debounced.trim().toLowerCase().replace(/^@/, "").split(/\s+/).filter(Boolean);
  const shown = people.filter((p) => p.id !== me).filter((p) => {
    if (!words.length) return true;
    const haystack = `${p.name} ${p.username} @${p.username} ${p.village} ${p.district}`.toLowerCase();
    return words.every((w) => haystack.includes(w.replace(/^@/, "")));
  });
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 pb-24 pt-32">
      <PageVideo name="people" />
      <h1 className="gold-text text-center font-display text-6xl">Find People</h1>
      <div className="relative mt-10">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-glow"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, @username, village or district..."
          className="liquid-glass w-full py-4 pl-14 pr-5 text-cream outline-none placeholder:text-cream/50 focus:border-glow"
        />
      </div>
      {loading ? <span className="skeleton mb-5 mt-12 block h-3 w-36 rounded-full" aria-label="Loading people" /> : <h2 className="mb-5 mt-12 text-[11px] uppercase tracking-[0.35em] text-glow">{debounced.trim() ? (shown.length ? "Search Results" : "No Results") : "Suggested People"}</h2>}
      {!loading && <div className="grid gap-4 md:grid-cols-3">
        {shown.map((p) => { const on = follows.some((f) => f.follower === me && f.following === p.id); return (
          <div key={p.id} className="liquid-glass p-6 text-center">
          <a href={`/people/${p.id}`} className="block">
            {p.photo ? <img loading="lazy" decoding="async" src={p.photo} alt="" className="mx-auto h-16 w-16 rounded-full object-cover ring-2 ring-lantern" /> :
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-lantern font-display text-2xl text-lantern">{p.name[0]}</span>}
            <span className="mt-4 block font-display text-xl">{p.name}</span>
            {p.username && <span className="mt-0.5 block text-xs text-lantern">@{p.username}</span>}
            {[p.village, p.district].filter(Boolean).length > 0 && <span className="mt-1 block text-sm text-cream/70">{[p.village, p.district].filter(Boolean).join(", ")}</span>}
            <span className="mt-2 block text-xs text-glow">{p.stories} {p.stories === 1 ? "story" : "stories"}</span>
          </a>
          {me ? <button className={`btn-outline neon-login mt-4 bg-black/40 px-5 py-1.5 text-[10px] ${on ? "nav-active" : ""}`} onClick={async () => { setFollows(on ? follows.filter((f) => !(f.follower === me && f.following === p.id)) : [...follows, { follower: me, following: p.id }]); try { await toggleFollow(me, p.id, on); } catch { setFollows(follows); } }}>{on ? "Following" : "Follow"}</button>
          : <a href="/login" className="btn-outline neon-login mt-4 inline-block bg-black/40 px-5 py-1.5 text-[10px]">Follow</a>}
          </div>
        ); })}
      </div>}
      {loading && <div className="grid gap-4 md:grid-cols-3">{[1,2,3].map((i) => <div key={i} className="liquid-glass p-6 text-center"><span className="skeleton mx-auto block h-16 w-16 rounded-full" /><span className="skeleton mx-auto mt-4 block h-4 w-28 rounded-full" /><span className="skeleton mx-auto mt-3 block h-3 w-20 rounded-full" /><span className="skeleton mx-auto mt-3 block h-3 w-14 rounded-full" /></div>)}</div>}
      {!loading && shown.length === 0 && <div className="liquid-glass mx-auto mt-10 max-w-md p-8 text-center"><p className="font-display text-2xl">No one found</p><p className="mt-2 text-sm text-cream/75">Try a different name, username, village or district.</p></div>}
    </main>
  );
}
