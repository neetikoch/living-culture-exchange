"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { fetchPosts, ADMIN_UID, type Post } from "@/lib/posts";
import { loadProfile, type Profile } from "@/lib/profile";
export default function PersonClient({ id }: { id: string }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [prof, setProf] = useState<Profile>({});
  useEffect(() => { loadProfile(id).then(setProf); fetchPosts().then((all) => setPosts(all.filter((p) => p.authorId === id))).catch(() => setPosts([])); }, [id]);
  const first = posts?.[0];
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 pb-24 pt-32">
      <PageVideo name="profile" />
      {prof.cover && <img src={prof.cover} alt="" className="mb-6 h-44 w-full rounded-3xl object-cover ring-1 ring-lantern" />}
      <div className="liquid-glass p-8 text-center">
        {(prof.photo || first?.authorPhoto) ? <img src={prof.photo || first?.authorPhoto} alt="" className="mx-auto h-28 w-28 rounded-full object-cover ring-2 ring-lantern shadow-[0_0_35px_rgba(212,175,95,0.45)]" /> :
          <span className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-lantern font-display text-5xl text-lantern">{(prof.name || first?.author)?.[0] || "?"}</span>}
        <h1 className="gold-text mt-5 font-display text-5xl">{prof.name || first?.author || "Profile"}</h1>
        {(prof.village || first) && <p className="mt-2 text-cream/75">{prof.village || first?.village}, {prof.district || first?.district}</p>}
        {prof.username && <p className="mt-2 text-sm text-glow">@{prof.username}</p>}
        {id === ADMIN_UID && <p className="mt-2 inline-block rounded-full border border-lantern px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-lantern">Admin</p>}
        {prof.bio && <p className="mx-auto mt-3 max-w-md text-sm text-cream/80">{prof.bio}</p>}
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
