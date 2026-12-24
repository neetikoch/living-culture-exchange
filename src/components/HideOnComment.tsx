"use client";
import { useEffect, useState } from "react";
export default function HideOnComment({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setHidden(!!(e as CustomEvent).detail);
    window.addEventListener("comment-sheet", on);
    return () => window.removeEventListener("comment-sheet", on);
  }, []);
  if (hidden) return null;
  return <>{children}</>;
}
