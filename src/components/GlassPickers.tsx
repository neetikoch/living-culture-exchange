"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// Boss (2026-12-28): date/start/end popups in our liquid-glass theme,
// not the phone's red native picker.
const glass = "liquid-glass border border-white/50 bg-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-[16px] backdrop-saturate-150";
const btn = "min-h-0 rounded-full border border-lantern/70 bg-white/10 px-4 py-1.5 text-sm normal-case tracking-normal text-cream hover:bg-white/20";
const sel = "border-glow bg-glow/20 text-cream shadow-[0_0_10px_rgba(45,212,191,0.8),0_0_24px_rgba(45,212,191,0.45),inset_0_0_12px_rgba(45,212,191,0.35)]";

function Shell({ title, onClose, children, footer }: any) {
  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className={`${glass} w-full max-w-sm rounded-[2rem] p-5 text-cream`} onClick={(e) => e.stopPropagation()}>
        <p className="gold-text text-center font-display text-2xl">{title}</p>
        {children}
        <div className="mt-4 flex justify-between gap-2">{footer}</div>
      </div>
    </div>, document.body);
}

export function GlassDate({ value, onChange, inputClass }: { value: string; onChange: (v: string) => void; inputClass: string }) {
  const [open, setOpen] = useState(false);
  const base = value ? new Date(value + "T12:00:00") : new Date();
  const [view, setView] = useState({ y: base.getFullYear(), m: base.getMonth() });
  useEffect(() => { if (open) { const b = value ? new Date(value + "T12:00:00") : new Date(); setView({ y: b.getFullYear(), m: b.getMonth() }); } }, [open, value]);
  const first = new Date(view.y, view.m, 1).getDay();
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const label = value ? new Date(value + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Select date";
  const move = (d: number) => setView((v) => { const n = new Date(v.y, v.m + d, 1); return { y: n.getFullYear(), m: n.getMonth() }; });
  return (<>
    <button type="button" className={`${inputClass} text-left ${value ? "" : "text-cream/50"}`} onClick={() => setOpen(true)}>{label}</button>
    {open && <Shell title="Select Date" onClose={() => setOpen(false)} footer={<>
      <button type="button" className={btn} onClick={() => { onChange(""); setOpen(false); }}>Clear</button>
      <button type="button" className={btn} onClick={() => setOpen(false)}>Cancel</button></>}>
      <div className="mt-3 flex flex-wrap justify-center gap-2">{[["Today",0],["Tomorrow",1],["In 7 days",7]].map(([t,d]:any)=>{const x=new Date();x.setDate(x.getDate()+d);const iso=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`;return <button key={t} type="button" className={`${btn} ${iso===value?sel:""}`} onClick={()=>{onChange(iso);setOpen(false);}}>{t}</button>;})}</div>
      <div className="mt-3 flex items-center justify-between">
        <button type="button" className={btn} onClick={() => move(-1)}>‹</button>
        <p className="font-display text-lg">{new Date(view.y, view.m).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
        <button type="button" className={btn} onClick={() => move(1)}>›</button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-wider text-lantern">{["Su","Mo","Tu","We","Th","Fr","Sa"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: first }).map((_, i) => <span key={"e" + i} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
          const iso = `${view.y}-${String(view.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          return <button key={d} type="button" onClick={() => { onChange(iso); setOpen(false); }}
            className={`min-h-0 rounded-full border border-white/30 bg-white/10 py-2 text-sm normal-case tracking-normal text-cream hover:bg-white/25 ${iso === value ? sel : ""}`}>{d}</button>;
        })}
      </div>
    </Shell>}
  </>);
}

export function GlassTime({ value, onChange, inputClass, title }: { value: string; onChange: (v: string) => void; inputClass: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [h, setH] = useState(12); const [min, setMin] = useState(0); const [ap, setAp] = useState("PM");
  useEffect(() => { if (open) { const [hh, mm] = (value || "12:00").split(":").map(Number); setAp(hh >= 12 ? "PM" : "AM"); setH(hh % 12 || 12); setMin(mm || 0); } }, [open, value]);
  const label = value ? (() => { const [hh, mm] = value.split(":").map(Number); return `${hh % 12 || 12}:${String(mm).padStart(2, "0")} ${hh >= 12 ? "PM" : "AM"}`; })() : "Select time";
  const col = "flex max-h-64 flex-col gap-2 overflow-y-auto p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
  const item = (on: boolean) => `min-h-0 shrink-0 rounded-full border border-white/30 bg-white/10 px-3 py-2 text-sm normal-case tracking-normal text-cream hover:bg-white/25 ${on ? sel : ""}`;
  return (<>
    <button type="button" className={`${inputClass} text-left ${value ? "" : "text-cream/50"}`} onClick={() => setOpen(true)}>{label}</button>
    {open && <Shell title={title} onClose={() => setOpen(false)} footer={<>
      <button type="button" className={btn} onClick={() => { onChange(""); setOpen(false); }}>Clear</button>
      <button type="button" className={btn} onClick={() => setOpen(false)}>Cancel</button>
      <button type="button" className={`${btn} ${sel}`} onClick={() => { const hh = (h % 12) + (ap === "PM" ? 12 : 0); onChange(`${String(hh).padStart(2, "0")}:${String(min).padStart(2, "0")}`); setOpen(false); }}>Set</button></>}>
      <div className="mt-3 flex flex-wrap justify-center gap-2">{[["9:00 AM","09:00"],["12:00 PM","12:00"],["3:00 PM","15:00"],["6:00 PM","18:00"],["8:00 PM","20:00"]].map(([t,v])=><button key={v} type="button" className={`${btn} ${v===value?sel:""}`} onClick={()=>{onChange(v);setOpen(false);}}>{t}</button>)}</div>
      <p className="mt-2 text-center font-display text-4xl">{h}:{String(min).padStart(2, "0")} <span className="text-xl text-lantern">{ap}</span></p>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] uppercase tracking-wider text-lantern"><span>Hour</span><span>Minute</span><span>AM / PM</span></div><div className="mt-1 grid grid-cols-3 gap-2 text-center">
        <div className={col}>{Array.from({ length: 12 }, (_, i) => i + 1).map((x) => <button key={x} type="button" className={item(x === h)} onClick={() => setH(x)}>{x}</button>)}</div>
        <div className={col}>{Array.from({ length: 12 }, (_, i) => i * 5).map((x) => <button key={x} type="button" className={item(x === min)} onClick={() => setMin(x)}>{String(x).padStart(2, "0")}</button>)}</div>
        <div className={col}>{["AM", "PM"].map((x) => <button key={x} type="button" className={item(x === ap)} onClick={() => setAp(x)}>{x}</button>)}</div>
      </div>
    </Shell>}
  </>);
}

export function GlassCountry({ value, onChange, inputClass, options }: { value: string; onChange: (v: string) => void; inputClass: string; options: string[] }) {
  const [open, setOpen] = useState(false); const [q, setQ] = useState("");
  const list = options.filter((c) => c.toLowerCase().includes(q.toLowerCase()));
  return (<>
    <button type="button" className={`${inputClass} flex items-center justify-between text-left ${value ? "" : "text-cream/50"}`} onClick={() => setOpen(true)}><span>{value || "Select country"}</span><span className="ml-3 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-glow/60 bg-glow/15 text-glow shadow-[0_0_12px_rgba(64,255,190,0.4)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="m6 9 6 6 6-6"/></svg></span></button>
    {open && <Shell title="Select Country" onClose={() => setOpen(false)} footer={<button type="button" className={btn} onClick={() => setOpen(false)}>Cancel</button>}>
      <input autoFocus placeholder="Search country" value={q} onChange={(e) => setQ(e.target.value)} className="mt-3 w-full rounded-full border border-white/40 bg-white/10 px-4 py-2 text-cream placeholder:text-cream/50 outline-none" />
      <div className="mt-3 flex max-h-72 flex-col gap-1 overflow-y-auto pr-1">
        {list.map((c) => <button key={c} type="button" onClick={() => { onChange(c); setOpen(false); setQ(""); }}
          className={`!min-h-[44px] shrink-0 rounded-full border px-4 py-2.5 text-left leading-normal text-sm normal-case tracking-normal text-cream hover:bg-white/25 ${c === value ? sel : "border-white/20 bg-white/10"}`}>{c}</button>)}
        {!list.length && <p className="py-3 text-center text-sm text-cream/70">No country found</p>}
      </div>
    </Shell>}
  </>);
}
