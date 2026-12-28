"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
export default function UnsavedGuard() {
  const path = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false); const target = useRef<string | null>(null); const leavingUntil = useRef(0);
  useEffect(() => {
    if (!/\/(write|edit)(\/|$)/.test(path || "") && path !== "/events") return;
    let dirty = false;
    const onInput = (e: Event) => { const t = e.target as HTMLElement; if (t.closest("[data-search]")) return; if ((t as HTMLInputElement).type === "search") return; dirty = Array.from(document.querySelectorAll("input,textarea")).some((el:any)=>el.type!=="search" && !/search/i.test(el.placeholder||"") && el.value && el.value.trim()); };
    const onPop = () => { if (dirty && Date.now() >= leavingUntil.current) { history.pushState(null, "", location.href); target.current = "__back__"; setOpen(true); } };
    const onClick = (e: MouseEvent) => {
      if (!dirty || Date.now() < leavingUntil.current) return;
      const a = (e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname) return;
      e.preventDefault(); e.stopPropagation(); target.current = url.pathname + url.search; setOpen(true);
    };
    document.addEventListener("input", onInput, true);
    document.addEventListener("click", onClick, true);
    history.pushState(null, "", location.href); window.addEventListener("popstate", onPop);
    const t = setInterval(() => { if (document.body.innerText.includes("Story saved!") || document.body.innerText.includes("Event posted!") || document.body.innerText.includes("Event saved.")) dirty = false; if (dirty && !Array.from(document.querySelectorAll("input,textarea")).some((el:any)=>el.type!=="search" && !/search/i.test(el.placeholder||"") && el.value && el.value.trim())) dirty = false; }, 500);
    return () => { document.removeEventListener("input", onInput, true); document.removeEventListener("click", onClick, true); window.removeEventListener("popstate", onPop); clearInterval(t); };
  }, [path]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 p-5 backdrop-blur-[6px]" onClick={() => setOpen(false)}>
      <div className="liquid-glass w-full max-w-sm rounded-[28px] p-6 text-center shadow-[0_18px_60px_rgba(0,0,0,0.5),0_0_24px_rgba(64,255,190,0.25)]" onClick={(e) => e.stopPropagation()}>
        <p className="font-display text-lg text-lantern">Unsaved changes</p>
        <p className="mt-2 text-sm leading-relaxed text-cream/85">You have unsaved changes. Leave this page?</p>
        <div className="mt-5 flex gap-3">
          <button onClick={() => setOpen(false)} className="liquid-glass flex-1 rounded-full py-2.5 text-sm text-cream">Cancel</button>
          <button onClick={() => { leavingUntil.current = Date.now() + 3000; setOpen(false); if (target.current === "__back__") { history.back(); setTimeout(() => history.back(), 50); } else if (target.current) router.push(target.current); }} className="flex-1 rounded-full border border-glow/60 bg-glow/15 py-2.5 text-sm text-glow shadow-[0_0_16px_rgba(64,255,190,0.35)]">Leave</button>
        </div>
      </div>
    </div>
  );
}
