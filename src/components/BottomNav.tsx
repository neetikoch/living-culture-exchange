"use client";
import { usePathname } from "next/navigation";
const items = [
  { label: "Home", href: "/", icon: "⌂" },
  { label: "Feed", href: "/stories", icon: "▦" },
  { label: "Write", href: "/write", icon: "✎" },
  { label: "People", href: "/people", icon: "☺" },
  { label: "Profile", href: "/profile", icon: "◎" },
];
export default function BottomNav() {
  const path = usePathname();
  return (
    <>
      {path !== "/" && (
        <button onClick={() => history.back()} aria-label="Back" className="liquid-glass fixed left-4 top-20 z-50 flex h-11 w-11 items-center justify-center rounded-full text-lg text-lantern">←</button>
      )}
      <nav className="fixed inset-x-3 bottom-3 z-50 flex justify-around rounded-full border border-white/25 bg-black/45 px-2 py-2 shadow-[0_0_25px_rgba(52,217,165,0.25)] backdrop-blur-md">
        {items.map((i) => (
          <a key={i.label} href={i.href} className={`flex flex-col items-center px-3 py-1 text-[10px] uppercase tracking-wider ${path === i.href ? "text-glow" : "text-cream/80"}`}>
            <span className="text-base leading-none">{i.icon}</span>{i.label}
          </a>
        ))}
      </nav>
    </>
  );
}
