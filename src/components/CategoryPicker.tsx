"use client";
import { useState } from "react";
const CATS = ["Festival", "Food", "Dress", "Tradition"];
export default function CategoryPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} className="liquid-glass flex w-full items-center justify-between px-4 py-3 text-left">
        <span>{value}</span><span className="text-gold">▾</span>
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full z-[60] mt-2 overflow-hidden rounded-3xl border border-white/60 bg-[#04100b]/45 shadow-[0_0_40px_rgba(52,217,165,0.35),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-2xl backdrop-saturate-150">
          {CATS.map((c) => (
            <button key={c} type="button" onClick={() => { onChange(c); setOpen(false); }}
              className={`flex w-full items-center justify-between border-b border-white/20 px-5 py-4 text-left text-cream [text-shadow:0_1px_8px_rgba(0,0,0,0.9)] last:border-b-0 ${c === value ? "bg-white/10 text-gold" : ""}`}>
              <span>{c}</span>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${c === value ? "border-gold" : "border-white/50"}`}>
                {c === value && <span className="h-2.5 w-2.5 rounded-full bg-gold" />}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
