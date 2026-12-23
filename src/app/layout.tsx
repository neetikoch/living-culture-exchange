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
        <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 px-3 py-3 text-[9px] uppercase tracking-[0.08em]">
          <span className="shrink-0 whitespace-nowrap font-display text-sm normal-case tracking-normal text-lantern">
            {text.siteName}
          </span>
          <nav className="nav-scroll hidden min-w-0 flex-1 gap-2 overflow-x-auto md:flex">
            {text.nav.map((item) => (
              <a key={item} href={item === "Find People" ? "/people" : `/${item.toLowerCase()}`} className="btn-outline whitespace-nowrap px-2.5 py-1">
                {item}
              </a>
            ))}
          </nav>
          <span className="login-box shrink-0">
            <a href="/login" className="btn-outline neon-login whitespace-nowrap px-2.5 py-1">
              {text.login}
            </a>
          </span>
        </header>
        {children}
      </body>
    </html>
  );
}
