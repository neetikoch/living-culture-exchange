"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { fetchPost, fetchPostsByAuthor, fetchSaves, toggleSave, fetchFollows, ADMIN_UID } from "@/lib/posts";
import ProfileStats from "@/components/ProfileStats";
import ProfileSkeleton from "@/components/ProfileSkeleton";
import { loadProfile } from "@/lib/profile";
export default function ProfilePage() {
  const [user, setUser] = useState<any>(undefined);
  const [saved, setSaved] = useState<any>(null); const [loaded, setLoaded] = useState(false);
  const [myStories, setMyStories] = useState<any[]>([]); const [copied, setCopied] = useState(false); const [savedStories, setSavedStories] = useState<any[]>([]); const [follows, setFollows] = useState<any[]>([]);
  useEffect(() => watchUser((u) => {
    setUser(u);
    if (!u) return;
    // Everything in parallel (was sequential: posts -> follows -> saves).
    Promise.allSettled([
      loadProfile(u.uid).then(setSaved),
      fetchPostsByAuthor(u.uid).then(setMyStories),
      fetchFollows().then(setFollows),
      fetchSaves(u.uid).then(async (ids) => {
        const found = await Promise.all(ids.map((id) => fetchPost(id).catch(() => null)));
        setSavedStories(found.filter(Boolean));
      }),
    ]).then(() => { setSaved((s: any) => s || {}); setLoaded(true); });
  }), []);
  useEffect(() => { if (myStories.length && location.hash === "#stories") document.getElementById("stories")?.scrollIntoView({ behavior: "smooth" }); }, [myStories]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center">
      <PageVideo name="profile" />
      {user === undefined && <ProfileSkeleton variant="own" />}
      {user === null && (<>
        <h1 className="gold-text font-display text-5xl">Profile</h1>
        <p className="mt-5 max-w-md text-cream/85">Login with Gmail first. Your profile is made automatically from your Google account.</p>
        <a href="/login" className="btn-outline neon-login mt-10 bg-black/40">Continue with Google</a>
      </>)}
      {user && !loaded && <ProfileSkeleton variant="own" />}
      {user && loaded && (<>
        <div className="liquid-glass neon-login flex w-full max-w-lg flex-col items-center bg-black/30 px-8 py-10 backdrop-blur-md backdrop-saturate-150">
        {(saved.photo || user.photoURL) && <img loading="lazy" decoding="async" src={saved.photo || user.photoURL} alt="" className="h-28 w-28 rounded-full object-cover ring-2 ring-lantern shadow-[0_0_35px_rgba(212,175,95,0.45)]" />}
        <h1 className="gold-text mt-6 font-display text-5xl">{saved.name || user.displayName || "Your Profile"}</h1>
        {saved.username && <p className="mt-2 text-sm text-glow">@{saved.username}</p>}
        {user.uid === ADMIN_UID && <p className="mt-2 inline-block rounded-full border border-lantern px-3 py-1 text-[10px] uppercase tracking-[0.3em] text-lantern">Admin</p>}
        {saved.joinedAt && <p className="mt-1 text-xs text-cream/60">Joined {new Date(saved.joinedAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>}
        {(saved.village || saved.district) && <p className="mt-2 text-sm text-glow">{[saved.village, saved.district].filter(Boolean).join(", ")}</p>}
        {saved.bio && <p className="mt-3 max-w-md text-cream/85">{saved.bio}</p>}
        <ProfileStats uid={user.uid} stories={myStories.length} follows={follows} />
        {myStories.length === 0 && <p className="mt-5 max-w-md text-cream/85">Your profile is ready. Your stories will appear here.</p>}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href="/write" className="btn-outline neon-login bg-black/40">Write Your Story</a>
          <button className="btn-outline neon-login bg-black/40" onClick={async () => {
            // Public profile link (not /profile, which only works for you).
            const url = `${location.origin}/people/${user.uid}`;
            try {
              if (navigator.share) { await navigator.share({ title: saved.name || "My profile", url }); return; }
              await navigator.clipboard.writeText(url);
            } catch { return; }
            setCopied(true); setTimeout(() => setCopied(false), 3000);
          }}>{copied ? "Profile Link Copied" : "Share Profile"}</button>
        </div>
        </div>
        {myStories.length > 0 && (
          <div id="stories" className="mt-12 grid w-full max-w-4xl gap-5 md:grid-cols-2">
            {myStories.map((story) => (
              <a key={story.id} href={`/stories/${story.id}`} className="liquid-glass neon-card block overflow-hidden text-left">
                <img loading="lazy" decoding="async" src={story.image || "/posters/stories.jpg"} alt={story.title} className="h-44 w-full object-cover" />
                <div className="p-5">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{story.category} · {story.village}, {story.district}</p>
                  <h2 className="mt-2 font-display text-2xl">{story.title}</h2>
                  <p className="mt-2 text-sm text-cream/75">{(story.body || "").slice(0, 100)}</p>
                </div>
              </a>
            ))}
          </div>
        )}
        {myStories.length === 0 && <div id="stories" />}
        {savedStories.length === 0 && (
          <div className="liquid-glass mt-14 w-full max-w-4xl px-6 py-8">
            <h2 className="gold-text font-display text-3xl">Saved Stories</h2>
            <p className="mt-2 text-sm text-cream/75">No saved stories yet. Tap Save on a story you love and it will wait for you here.</p>
          </div>
        )}
        {savedStories.length > 0 && (
          <div className="mt-14 w-full max-w-4xl">
            <h2 className="gold-text font-display text-3xl">Saved Stories</h2>
            <div className="mt-6 grid gap-5 text-left md:grid-cols-2">
              {savedStories.map((story) => (
                <div key={story.id} className="liquid-glass neon-card relative overflow-hidden">
                  <a href={`/stories/${story.id}`} className="block">
                    <img loading="lazy" decoding="async" src={story.image || "/posters/stories.jpg"} alt={story.title} className="h-44 w-full object-cover" />
                    <div className="p-5 pb-16"><h3 className="font-display text-2xl">{story.title}</h3><p className="mt-1 text-sm text-cream/70">{story.village}, {story.district}</p></div>
                  </a>
                  <button className="absolute bottom-4 right-4 min-h-0 rounded-full border border-lantern/70 bg-white/10 px-3 py-1 text-xs normal-case tracking-normal text-cream backdrop-blur-md" onClick={async () => { setSavedStories((prev) => prev.filter((x) => x.id !== story.id)); try { await toggleSave(story.id, user.uid, true); } catch { setSavedStories((prev) => [...prev, story]); } }}>Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </>)}
    </main>
  );
}
