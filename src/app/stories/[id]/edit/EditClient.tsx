"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { fetchPost, updatePost, uploadPhoto } from "@/lib/posts";
import CategoryPicker from "@/components/CategoryPicker";
export default function EditClient({ id }: { id: string }) {
  const [user, setUser] = useState<any>(undefined);
  const [title, setTitle] = useState(""); const [village, setVillage] = useState("");
  const [district, setDistrict] = useState(""); const [category, setCategory] = useState("Festival");
  const [body, setBody] = useState(""); const [photo, setPhoto] = useState(""); const [msg, setMsg] = useState(""); const [loaded, setLoaded] = useState(false); const [missing, setMissing] = useState(false);
  useEffect(() => watchUser(setUser), []);
  useEffect(() => {
    fetchPost(id).then((p) => {
      if (!p) { setMissing(true); return; }
      setTitle(p.title); setVillage(p.village); setDistrict(p.district);
      setCategory(p.category); setBody(p.body); setPhoto(p.image || "");
      document.title = `Edit: ${p.title} · Living Culture Exchange`;
      setLoaded(true);
    }).catch(() => setMissing(true));
  }, [id]);
  const input = "liquid-glass px-4 py-3 outline-none placeholder:text-cream/50";
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32">
      <PageVideo name="write" />
      <h1 className="gold-text text-center font-display text-5xl">Edit Story</h1>
      {missing && <p className="mt-10 text-center text-cream/80">Story not found. <a className="text-glow underline" href="/stories">Back to Stories</a></p>}
      {!loaded && !missing && <div className="liquid-glass mt-10 grid gap-4 p-6" aria-label="Loading story">{[1,2,3,4].map((i) => <span key={i} className="skeleton block h-12 w-full rounded-2xl" />)}</div>}
      {loaded && <form className="liquid-glass mt-10 grid gap-4 p-6" onSubmit={(e) => e.preventDefault()}>
        <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Story title" />
        <div className="grid gap-4 md:grid-cols-2">
          <input className={input} value={village} onChange={(e) => setVillage(e.target.value)} placeholder="Village" />
          <input className={input} value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" />
        </div>
        <CategoryPicker value={category} onChange={setCategory} />
        <textarea rows={6} className={input} value={body} onChange={(e) => setBody(e.target.value)} />
        <label className="liquid-glass cursor-pointer px-4 py-6 text-center text-sm text-cream/75">
          {photo ? <img src={photo} alt="" className="mx-auto max-h-56 rounded-2xl object-cover" /> : "Add a photo"}
          <input type="file" accept="image/*" className="mt-3 block w-full text-xs" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhoto(await uploadPhoto(f)); }} />
        </label>
        <button className="btn-outline neon-login" onClick={async () => {
          try { await updatePost(id, { title, village, district, category, body, image: photo }); setMsg("Saved!"); setTimeout(() => location.href = `/stories/${id}`, 700); }
          catch (e: any) { setMsg(/link/i.test(e?.message || "") ? e.message : "Could not save. Only your own story can be edited."); }
        }}>Save Changes</button>
        {msg && <p className="text-center text-sm text-glow">{msg}</p>}
      </form>}
    </main>
  );
}
