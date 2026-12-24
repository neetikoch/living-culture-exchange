"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
const items = [
  { label: "Home", href: "/", icon: "⌂" },
  { label: "Feed", href: "/stories", icon: "▦" },
  { label: "Write", href: "/write", icon: "✎" },
  { label: "People", href: "/people", icon: "☺" },
  { label: "Profile", href: "/profile", icon: "◎" },
];
export default function BottomNav() {
  const path = usePathname();
  const [hidden, setHidden] = useState(false);
  const [tapped, setTapped] = useState(false);
  useEffect(() => {
    const onTap = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("a,button,input,textarea,select,label,[role=button]")) return;
      setTapped((v) => !v);
    };
    document.addEventListener("click", onTap);
    return () => document.removeEventListener("click", onTap);
  }, []);
  useEffect(() => { const h = (e: Event) => setHidden(!!(e as CustomEvent).detail); window.addEventListener("comment-sheet", h); return () => window.removeEventListener("comment-sheet", h); }, []);
  const gone = hidden || tapped;
  return (
    <>
      {path !== "/" && (
        <button onClick={() => history.back()} aria-label="Back" className={`liquid-glass fixed left-4 top-20 z-50 flex h-11 w-11 items-center justify-center rounded-full text-lg text-glow shadow-[0_0_18px_rgba(52,217,165,0.65),inset_0_0_12px_rgba(52,217,165,0.35)] transition-all duration-500 ease-out ${gone ? "pointer-events-none -translate-y-3 opacity-0" : "translate-y-0 opacity-100"}`}>←</button>
      )}
      <nav className={`liquid-glass fixed inset-x-3 bottom-3 z-50 flex justify-around !rounded-full border-glow/70 px-2 py-2 shadow-[0_0_28px_rgba(52,217,165,0.55),inset_0_0_18px_rgba(52,217,165,0.25)] backdrop-blur-md backdrop-saturate-150 transition-all duration-500 ease-out ${gone ? "pointer-events-none translate-y-6 opacity-0" : "translate-y-0 opacity-100"}`}>
        {items.map((i) => { const active = i.href === "/" ? path === "/" : path === i.href || path.startsWith(i.href + "/"); return (
          <a key={i.label} href={i.href} className={`flex flex-col items-center rounded-full border border-glow/50 px-3 py-1 text-[10px] uppercase tracking-wider [text-shadow:0_1px_6px_rgba(0,0,0,0.8)] ${active ? "scale-110 border-lantern bg-glow/30 font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_0_24px_rgba(52,217,165,0.95),0_0_40px_rgba(212,175,95,0.55)]" : "text-cream/85 shadow-[0_0_14px_rgba(52,217,165,0.45)]"}`}>
            <span className="text-base leading-none">{i.icon}</span>{i.label}
          </a>
        ); })}
      </nav>
    </>
  );
}
