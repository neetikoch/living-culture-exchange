"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { fetchPostsByAuthor, fetchFollows, toggleFollow, fetchBlocked, setBlocked, ADMIN_UID, type Post } from "@/lib/posts";
import ProfileStats from "@/components/ProfileStats";
import ProfileSkeleton from "@/components/ProfileSkeleton";
import { watchUser } from "@/lib/firebase";
import { loadPublicProfile, type Profile } from "@/lib/profile";
export default function PersonClient({ id }: { id: string }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [prof, setProf] = useState<Profile | null>(null); const [me, setMe] = useState<any>(undefined); const [follows, setFollows] = useState<any[] | null>(null); const [isBlk, setIsBlk] = useState<boolean | null>(null);
  useEffect(() => watchUser(setMe), []);
  useEffect(() => { loadPublicProfile(id).then(setProf); fetchFollows().then(setFollows).catch(()=>setFollows([])); fetchPostsByAuthor(id).then(setPosts).catch(() => setPosts([])); }, [id]);
  // Blocked list is admin-only in the rules: only ask for it as admin,
  // so normal visitors get no permission-denied noise.
  useEffect(() => {
    if (me?.uid !== ADMIN_UID) { setIsBlk(false); return; }
    fetchBlocked().then((b)=>setIsBlk(b.includes(id))).catch(()=>setIsBlk(false));
  }, [me?.uid, id]);
  const first = posts?.[0];
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 pb-24 pt-32">
      <PageVideo name="profile" />
      {!(prof && posts && follows && me !== undefined) ? <ProfileSkeleton /> : (
      <div className="liquid-glass p-8 text-center">
        {(prof.photo || first?.authorPhoto) ? <img loading="lazy" decoding="async" src={prof.photo || first?.authorPhoto} alt="" className="mx-auto h-28 w-28 rounded-full object-cover ring-2 ring-lantern shadow-[0_0_35px_rgba(212,175,95,0.45)]" /> :
          <span className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-lantern font-display text-5xl text-lantern">{(prof.name || first?.author)?.[0] || "?"}</span>}
        <h1 className="gold-text mt-5 font-display text-5xl">{prof.name || first?.author || "Profile"}</h1>
        {(prof.village || first) && <p className="mt-2 text-cream/75">{prof.village || first?.village}, {prof.district || first?.district}</p>}
        {prof.username && <p className="mt-2 text-sm text-glow">@{prof.username}</p>}
        {id === ADMIN_UID && <p className="mt-2 inline-block rounded-full border border-lantern px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-lantern">Admin</p>}
        {prof.bio && <p className="mx-auto mt-3 max-w-md text-sm text-cream/80">{prof.bio}</p>}
        <ProfileStats uid={id} stories={posts ? posts.length : null} follows={follows} />
        {me && me.uid !== id && <button className="btn-outline neon-login mt-5 bg-black/40" onClick={async () => { const on = follows.some((f)=>f.follower===me.uid && f.following===id); setFollows(on ? follows.filter((f)=>!(f.follower===me.uid && f.following===id)) : [...follows, {follower: me.uid, following: id}]); try { await toggleFollow(me.uid, id, on); } catch { setFollows(follows); } }}>{follows.some((f)=>f.follower===me.uid && f.following===id) ? "Following" : "Follow"}</button>}
        {me?.uid === ADMIN_UID && id !== ADMIN_UID && <button className="btn-outline mt-3 block mx-auto" onClick={async () => { await setBlocked(id, !isBlk); setIsBlk(!isBlk); }}>{isBlk ? "Unblock User" : "Block User"}</button>}
        {!me && <a href="/login" className="btn-outline neon-login mt-5 inline-block bg-black/40">Follow</a>}
      </div>)}
      <div id="stories" className="mt-10 grid scroll-mt-28 gap-5 md:grid-cols-2">
        {(posts || []).map((p) => (
          <a key={p.id} href={`/stories/${p.id}`} className="liquid-glass overflow-hidden">
            {p.image && <img loading="lazy" decoding="async" src={p.image} alt="" className="h-44 w-full object-cover" />}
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
