import type { Metadata } from "next";
import "./globals.css";
import { text } from "@/lib/text";
import SmoothScroll from "@/components/SmoothScroll";
import HeaderLogin from "@/components/HeaderLogin";
import BottomNav from "@/components/BottomNav";
import HideOnComment from "@/components/HideOnComment";

export const metadata: Metadata = {
  title: text.siteName,
  description: "Stories of village culture, told by the people who live them.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-forest text-cream">
        <SmoothScroll />
        <HideOnComment><header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 px-3 py-3 text-[9px] uppercase tracking-[0.08em]">
          <a href="/" className="shrink-0 whitespace-nowrap font-display text-sm normal-case tracking-normal text-lantern">{text.siteName}</a>
          <nav className="nav-scroll hidden min-w-0 flex-1 gap-2 overflow-x-auto md:flex">
            <a href="/" className="btn-outline whitespace-nowrap px-2.5 py-1">Home</a>
            <a href="/stories" className="btn-outline whitespace-nowrap px-2.5 py-1">Feed</a>
            {text.nav.map((item) => (
              <a key={item} href={item === "Find People" ? "/people" : `/${item.toLowerCase()}`} className="btn-outline whitespace-nowrap px-2.5 py-1">
                {item}
              </a>
            ))}
          </nav>
          <HeaderLogin />
        </header></HideOnComment>
        {children}
        <HideOnComment><footer className="relative mt-auto pb-28 md:pb-10 border-t border-glow/15 px-6 pt-10 text-center">
          <p className="font-display text-lg text-lantern">{text.siteName}</p>
          <p className="mt-2 text-xs text-cream/60">Every village has a story.</p>
          <nav className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[10px] uppercase tracking-[0.14em]">
            <a href="/stories" className="btn-outline px-3 py-1.5">Stories</a>
            <a href="/people" className="btn-outline px-3 py-1.5">Find People</a>
            <a href="/write" className="btn-outline px-3 py-1.5">Write Your Story</a>
            <a href="/about" className="btn-outline px-3 py-1.5">About</a>
            <a href="/rules" className="btn-outline px-3 py-1.5">Rules</a>
            <a href="/privacy" className="btn-outline px-3 py-1.5">Privacy</a>
          </nav>
        </footer></HideOnComment>
        <BottomNav />
      </body>
    </html>
  );
}
