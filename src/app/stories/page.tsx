"use client";
import { useState } from "react";
import PageVideo from "@/components/PageVideo";
import { sampleStories } from "@/lib/stories";

const categories = ["All", "Festival", "Food", "Dress", "Tradition"];
export default function StoriesPage() {
  const [category, setCategory] = useState("All");
  const [district, setDistrict] = useState("");
  const shown = sampleStories.filter((s) =>
    (category === "All" || s.category === category) &&
    s.district.toLowerCase().includes(district.toLowerCase())
  );
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 pb-24 pt-32">
      <PageVideo name="stories" />
      <h1 className="gold-text text-center font-display text-6xl">Stories</h1>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)}
            className={`border px-5 py-2 text-[11px] uppercase tracking-[0.2em] backdrop-blur transition ${category === c ? "border-glow bg-glow/15 text-glow" : "border-lantern/40 bg-black/40"}`}>
            {c}
          </button>
        ))}
        <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District"
          className="border border-lantern/40 bg-black/50 px-4 py-2 outline-none backdrop-blur placeholder:text-cream/50 focus:border-glow" />
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {shown.map((s) => (
          <article key={s.id} className="overflow-hidden border border-lantern/25 bg-black/55 backdrop-blur">
            <img src={s.image} alt={s.title} className="h-52 w-full object-cover" />
            <div className="p-5">
              <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{s.category} · {s.village}, {s.district}</p>
              <h2 className="mt-2 font-display text-2xl">{s.title}</h2>
              <p className="mt-2 text-sm text-cream/75">{s.excerpt}</p>
              <p className="mt-4 text-xs text-lantern">by {s.author}</p>
            </div>
          </article>
        ))}
      </div>
      {shown.length === 0 && <p className="mt-12 text-center text-cream/75">No stories here yet. Be the first to write one.</p>}
    </main>
  );
}
