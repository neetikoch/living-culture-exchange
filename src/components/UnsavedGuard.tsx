"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export default function UnsavedGuard() {
  const path = usePathname();
  useEffect(() => {
    if (!/\/(write|edit)(\/|$)/.test(path || "") && path !== "/events") return;
    let dirty = false;
    const onInput = (e: Event) => { const t = e.target as HTMLElement; if (t.closest("[data-search]")) return; if ((t as HTMLInputElement).type === "search") return; dirty = Array.from(document.querySelectorAll("input,textarea")).some((el:any)=>el.type!=="search" && !/search/i.test(el.placeholder||"") && el.value && el.value.trim()); };
    const onSubmit = () => { dirty = false; };
    const onBefore = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); } };
    const onClick = (e: MouseEvent) => {
      if (!dirty) return;
      const a = (e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname) return;
      if (!confirm("You have unsaved changes. Leave this page?")) { e.preventDefault(); e.stopPropagation(); }
      else dirty = false;
    };
    document.addEventListener("input", onInput, true);
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onBefore);
    const t = setInterval(() => { if (document.body.innerText.includes("Story saved!") || document.body.innerText.includes("Event posted!") || document.body.innerText.includes("Event saved.")) dirty = false; }, 1000);
    return () => { document.removeEventListener("input", onInput, true); document.removeEventListener("click", onClick, true); window.removeEventListener("beforeunload", onBefore); clearInterval(t); };
  }, [path]);
  return null;
}
