import type { Metadata } from "next";
import "./globals.css";
import { text } from "@/lib/text";
import SmoothScroll from "@/components/SmoothScroll";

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
        <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 text-[11px] uppercase tracking-[0.22em]">
          <span className="font-display text-sm normal-case tracking-normal text-lantern">
            {text.siteName}
          </span>
          <nav className="hidden gap-6 md:flex">
            {text.nav.map((item) => (
              <a key={item} href="#" className="opacity-80 transition hover:text-glow hover:opacity-100">
                {item}
              </a>
            ))}
          </nav>
          <a href="#" className="border border-lantern/70 px-4 py-2 transition hover:shadow-[0_0_18px_rgba(46,230,168,0.35)]">
            {text.login}
          </a>
        </header>
        {children}
      </body>
    </html>
  );
}
