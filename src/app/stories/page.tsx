"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import StoryCards from "@/components/StoryCards";

const categories = ["All", "Festival", "Food", "Dress", "Tradition"];
export default function StoriesPage() {
  const [category, setCategory] = useState("All");
  const [district, setDistrict] = useState(""); const [debounced, setDebounced] = useState("");
  useEffect(() => { const t = setTimeout(() => setDebounced(district), 300); return () => clearTimeout(t); }, [district]);
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 pb-24 pt-32">
      <PageVideo name="stories" />
      <h1 className="gold-text text-center font-display text-6xl">Stories</h1>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)}
            className={`btn-outline px-5 py-2 ${category === c ? "nav-active scale-105 font-bold text-white shadow-[0_0_22px_rgba(52,217,165,0.75)]" : "opacity-70"}`}>
            {c}
          </button>
        ))}
        <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Search stories, village or district..."
          className="liquid-glass px-4 py-2 outline-none placeholder:text-cream/50 focus:border-glow" />
      </div>
      <div className="mt-10"><StoryCards category={category} district={debounced} /></div>
    </main>
  );
}
