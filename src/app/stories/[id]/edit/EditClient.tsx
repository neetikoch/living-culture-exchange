"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { fetchPosts, updatePost, compressPhoto } from "@/lib/posts";
export default function EditClient({ id }: { id: string }) {
  const [user, setUser] = useState<any>(undefined);
  const [title, setTitle] = useState(""); const [village, setVillage] = useState("");
  const [district, setDistrict] = useState(""); const [category, setCategory] = useState("Festival");
  const [body, setBody] = useState(""); const [photo, setPhoto] = useState(""); const [msg, setMsg] = useState("");
  useEffect(() => watchUser(setUser), []);
  useEffect(() => { fetchPosts().then((posts) => { const p = posts.find((x) => x.id === id); if (p) { setTitle(p.title); setVillage(p.village); setDistrict(p.district); setCategory(p.category); setBody(p.body); setPhoto(p.image || ""); } }); }, [id]);
  const input = "liquid-glass px-4 py-3 outline-none placeholder:text-cream/50";
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32">
      <PageVideo name="write" />
      <h1 className="gold-text text-center font-display text-5xl">Edit Story</h1>
      <form className="liquid-glass mt-10 grid gap-4 p-6" onSubmit={(e) => e.preventDefault()}>
        <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Story title" />
        <div className="grid gap-4 md:grid-cols-2">
          <input className={input} value={village} onChange={(e) => setVillage(e.target.value)} placeholder="Village" />
          <input className={input} value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" />
        </div>
        <select className="liquid-glass bg-black/60 px-4 py-3 outline-none" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Festival</option><option>Food</option><option>Dress</option><option>Tradition</option>
        </select>
        <textarea rows={6} className={input} value={body} onChange={(e) => setBody(e.target.value)} />
        <label className="liquid-glass cursor-pointer px-4 py-6 text-center text-sm text-cream/75">
          {photo ? <img src={photo} alt="" className="mx-auto max-h-56 rounded-2xl object-cover" /> : "Add a photo"}
          <input type="file" accept="image/*" className="mt-3 block w-full text-xs" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhoto(await compressPhoto(f)); }} />
        </label>
        <button className="btn-outline neon-login" onClick={async () => {
          try { await updatePost(id, { title, village, district, category, body, image: photo }); setMsg("Saved!"); setTimeout(() => location.href = `/stories/${id}`, 700); }
          catch { setMsg("Could not save. Only your own story can be edited."); }
        }}>Save Changes</button>
        {msg && <p className="text-center text-sm text-glow">{msg}</p>}
      </form>
    </main>
  );
}
