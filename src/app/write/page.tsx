"use client";
import { useEffect, useRef, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { publishPost, isBlocked } from "@/lib/posts";
import { loadProfile } from "@/lib/profile";
import CategoryPicker from "@/components/CategoryPicker";
import PhotosPicker from "@/components/PhotosPicker";
export default function WritePage() {
  const [user, setUser] = useState<any>(undefined);
  const [title, setTitle] = useState(""); const [village, setVillage] = useState("");
  const [district, setDistrict] = useState(""); const [category, setCategory] = useState("Festival");
  const [body, setBody] = useState(""); const [photos, setPhotos] = useState<string[]>([]); const [photosBusy, setPhotosBusy] = useState(false);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const publishing = useRef(false); const requestId = useRef("");
  useEffect(() => watchUser(setUser), []);
  useEffect(() => { if (msg === "Write a title and your story first." && title.trim() && body.trim()) setMsg(""); }, [title, body, msg]);
  const publish = async () => {
    if (publishing.current) return;
    if (!user) { setMsg("Login first to publish."); return; }
    if (!title.trim() || !body.trim()) { setMsg("Write a title and your story first."); return; }
    if (await isBlocked(user.uid).catch(() => false)) { setMsg("You are blocked from posting."); return; }
    publishing.current = true;
    if (!requestId.current) requestId.current = `${user.uid}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    setBusy(true); setMsg("Publishing...");
    try {
      const saved = await loadProfile(user.uid);
      const id = await publishPost({
        title: title.trim(), village: village.trim(), district: district.trim(), category,
        body: body.trim(), image: photos[0] || "", images: photos, author: saved.name || user.displayName || "A Storyteller",
        authorId: user.uid, authorPhoto: saved.photo || user.photoURL || "",
      }, requestId.current);
      setMsg("Published! Opening your story...");
      setTimeout(() => { location.href = `/stories/${id}`; }, 800);
    } catch (e: any) { setMsg(/link/i.test(e?.message || "") ? e.message : "Could not publish. Daily limit is 5 stories. Try again later."); setBusy(false); publishing.current = false; }
  };
  const input = "liquid-glass px-4 py-3 outline-none placeholder:text-cream/50";
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32">
      <PageVideo name="write" />
      <h1 className="gold-text text-center font-display text-5xl">Write Your Story</h1>
      {user === undefined && <div className="liquid-glass mt-10 flex flex-col gap-4 p-6" aria-label="Loading write form" aria-busy="true"><span className="skeleton block h-3 w-24 rounded-full" /><span className="skeleton block h-12 w-full rounded-2xl" /><div className="grid gap-4 md:grid-cols-2"><span className="skeleton block h-12 w-full rounded-2xl" /><span className="skeleton block h-12 w-full rounded-2xl" /></div><span className="skeleton block h-11 w-44 rounded-full" /><span className="skeleton block h-44 w-full rounded-2xl" /><span className="skeleton block h-32 w-full rounded-2xl" /><span className="skeleton block h-12 w-full rounded-full" /></div>}
      {user === null && <div className="liquid-glass mx-auto mt-10 max-w-md bg-black/30 p-8 text-center backdrop-blur-md"><p className="font-display text-2xl">Login to write your story</p><p className="mt-2 text-cream/80">Your village story is waiting to be told.</p><a href="/login" className="btn-outline neon-login mt-6 inline-block bg-black/40">Continue with Google</a></div>}
      {user && <form className="liquid-glass mt-10 flex flex-col gap-4 p-6" onSubmit={(e) => e.preventDefault()}>
        <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Story Title</span><input placeholder="Story title" className={`${input} w-full`} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Village (optional)</span><input placeholder="Village (optional)" className={`${input} w-full`} value={village} onChange={(e) => setVillage(e.target.value)} /></label>
          <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">District (optional)</span><input placeholder="District (optional)" className={`${input} w-full`} value={district} onChange={(e) => setDistrict(e.target.value)} /></label>
        </div>
        <div><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Category</span><CategoryPicker value={category} onChange={setCategory} /></div>
        <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Your Story</span><textarea rows={6} placeholder="Tell your village story..." className={`${input} h-44 min-h-[11rem] w-full resize-y leading-relaxed`} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <PhotosPicker photos={photos} setPhotos={setPhotos} onBusyChange={setPhotosBusy} />
        <button type="button" disabled={busy || photosBusy} onClick={publish} className="btn-outline neon-login">{busy ? "Publishing..." : photosBusy ? "Uploading photos..." : "Publish Story"}</button>
        {msg && <p className="text-center text-sm text-glow">{msg}</p>}
      </form>}
    </main>
  );
}
