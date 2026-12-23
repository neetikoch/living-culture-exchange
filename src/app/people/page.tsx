"use client";
import { useState } from "react";
import PageVideo from "@/components/PageVideo";

const people = [
  { name: "Neeti Koch", village: "Rangtia", district: "Sherpur", stories: 2 },
  { name: "A Village Weaver", village: "Tangail", district: "Tangail", stories: 1 },
  { name: "A Farmer", village: "Jhenaigati", district: "Sherpur", stories: 1 },
];

export default function PeoplePage() {
  const [query, setQuery] = useState("");
  const shown = people.filter((p) =>
    `${p.name} ${p.village} ${p.district}`.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 pb-24 pt-32">
      <PageVideo name="people" />
      <h1 className="gold-text text-center font-display text-6xl">Find People</h1>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name, village or district"
        className="mt-10 w-full border border-lantern/40 bg-black/50 px-5 py-4 text-cream outline-none backdrop-blur placeholder:text-cream/50 focus:border-glow"
      />
      <h2 className="mb-5 mt-12 text-[11px] uppercase tracking-[0.35em] text-glow">Suggested People</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {shown.map((p) => (
          <a key={p.name} href="/profile" className="border border-lantern/25 bg-black/45 p-6 text-center backdrop-blur transition hover:shadow-[0_0_28px_rgba(46,230,168,0.3)]">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-lantern font-display text-2xl text-lantern">
              {p.name[0]}
            </span>
            <span className="mt-4 block font-display text-xl">{p.name}</span>
            <span className="mt-1 block text-sm text-cream/70">{p.village}, {p.district}</span>
            <span className="mt-2 block text-xs text-glow">{p.stories} stories</span>
          </a>
        ))}
      </div>
      {shown.length === 0 && <p className="mt-10 text-center text-cream/70">No one found yet.</p>}
    </main>
  );
}
