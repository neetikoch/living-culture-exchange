"use client";
import { useEffect, useState } from "react";
export default function HideOnComment({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setHidden(!!(e as CustomEvent).detail);
    window.addEventListener("comment-sheet", on);
    return () => window.removeEventListener("comment-sheet", on);
  }, []);
  return (
    <div aria-hidden={hidden} className={`transition-all duration-300 ease-out ${hidden ? "pointer-events-none -translate-y-2 opacity-0" : "translate-y-0 opacity-100"}`}>
      {children}
    </div>
  );
}
