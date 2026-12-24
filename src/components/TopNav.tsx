"use client";
import { usePathname } from "next/navigation";
import { text } from "@/lib/text";
export default function TopNav() {
  const path = usePathname();
  const links = [{ label: "Home", href: "/" }, { label: "Feed", href: "/stories" }, ...text.nav.map((item) => ({ label: item, href: item === "Find People" ? "/people" : `/${item.toLowerCase()}` }))];
  return (
    <nav className="nav-scroll hidden min-w-0 flex-1 gap-2 overflow-x-auto md:flex">
      {links.map((l) => { const active = l.href === "/" ? path === "/" : path === l.href || path.startsWith(l.href + "/"); return (
        <a key={l.label} href={l.href} className={`btn-outline whitespace-nowrap px-2.5 py-1 ${active ? "nav-active" : ""}`}>{l.label}</a>
      ); })}
    </nav>
  );
}
