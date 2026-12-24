"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { fetchPosts, type Post } from "@/lib/posts";
export default function PersonClient({ id }: { id: string }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  useEffect(() => { fetchPosts().then((all) => setPosts(all.filter((p) => p.authorId === id))).catch(() => setPosts([])); }, [id]);
  const first = posts?.[0];
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 pb-24 pt-32">
      <PageVideo name="profile" />
      <div className="liquid-glass p-8 text-center">
        {first?.authorPhoto ? <img src={first.authorPhoto} alt="" className="mx-auto h-28 w-28 rounded-full object-cover ring-2 ring-lantern shadow-[0_0_35px_rgba(212,175,95,0.45)]" /> :
          <span className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-lantern font-display text-5xl text-lantern">{first?.author?.[0] || "?"}</span>}
        <h1 className="gold-text mt-5 font-display text-5xl">{first?.author || "Profile"}</h1>
        {first && <p className="mt-2 text-cream/75">{first.village}, {first.district}</p>}
        <p className="mt-3 text-sm text-glow">{posts ? `${posts.length} ${posts.length === 1 ? "story" : "stories"}` : "Loading..."}</p>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {(posts || []).map((p) => (
          <a key={p.id} href={`/stories/${p.id}`} className="liquid-glass overflow-hidden">
            {p.image && <img src={p.image} alt="" className="h-44 w-full object-cover" />}
            <span className="block p-5">
              <span className="text-[10px] uppercase tracking-[0.3em] text-glow">{p.category} · {p.village}, {p.district}</span>
              <span className="mt-2 block font-display text-2xl">{p.title}</span>
              <span className="mt-2 block text-sm text-cream/75">{p.body.slice(0, 100)}</span>
            </span>
          </a>
        ))}
      </div>
      {posts && posts.length === 0 && <p className="mt-10 text-center text-cream/70">No stories yet.</p>}
    </main>
  );
}
