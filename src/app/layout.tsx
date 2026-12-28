import type { Metadata } from "next";
import "./globals.css";
import { text } from "@/lib/text";
import SmoothScroll from "@/components/SmoothScroll";
import HeaderLogin from "@/components/HeaderLogin";
import TopNav from "@/components/TopNav";
import BottomNav from "@/components/BottomNav";
import Monitoring from "@/components/Monitoring";
import UnsavedGuard from "@/components/UnsavedGuard";

export const metadata: Metadata = {
  metadataBase: new URL("https://living-culture-exchange.vercel.app"),
  title: { default: text.siteName, template: `%s · ${text.siteName}` },
  description:
    "Stories of village culture, told by the people who live them. Read and share festival, food, dress and tradition stories from villages everywhere.",
  keywords: ["village culture", "culture stories", "festival", "traditional food", "traditional dress", "village traditions", "storytelling"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: text.siteName,
    title: text.siteName,
    description: "Every village has a story. Read and share village culture stories.",
    url: "/",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: text.siteName }],
  },
  twitter: {
    card: "summary_large_image",
    title: text.siteName,
    description: "Every village has a story. Read and share village culture stories.",
    images: ["/og.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  robots: { index: true, follow: true },
  verification: { google: "6ZfqdilSCJXjXeRZtrjfKkyCMLFIS0YfZQDh_R1MVbk" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-forest text-cream">
        <SmoothScroll />
        <Monitoring />
        <UnsavedGuard />
        <header className="fixed inset-x-2 top-2 z-[90] flex items-center justify-between gap-1.5 rounded-full border border-white/25 bg-black/40 px-2.5 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl backdrop-saturate-150 text-[9px] uppercase tracking-[0.08em] md:gap-2 md:px-4">
          <a href="/" className="flex min-w-0 items-center gap-1.5 whitespace-nowrap font-display normal-case tracking-normal text-lantern md:gap-2"><span className="logo-anim shrink-0"><img src="/logo.png" alt="" width={30} height={30} className="block h-[26px] w-[26px] md:h-[30px] md:w-[30px]" /></span><span className="truncate text-[13px] leading-tight md:text-sm">{text.siteName}</span></a>
          <TopNav />
          <HeaderLogin />
        </header>
        {children}
        <footer className="relative mt-auto pb-44 border-t border-glow/15 px-6 pt-10 text-center">
          <p className="flex items-center justify-center gap-2 font-display text-lg text-lantern"><span className="logo-anim"><img src="/logo.png" alt="" width={36} height={36} className="block h-9 w-9" /></span>{text.siteName}</p>
          <p className="mt-2 text-xs text-cream/60">Every village has a story.</p>
          <nav className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[10px] uppercase tracking-[0.14em]">
            <a href="/stories" className="btn-outline px-3 py-1.5">Stories</a>
            <a href="/events" className="btn-outline px-3 py-1.5">Events</a>
            <a href="/people" className="btn-outline px-3 py-1.5">Find People</a>
            <a href="/write" className="btn-outline px-3 py-1.5">Write Your Story</a>
            <a href="/about" className="btn-outline px-3 py-1.5">About</a>
            <a href="/rules" className="btn-outline px-3 py-1.5">Rules</a>
            <a href="/privacy" className="btn-outline px-3 py-1.5">Privacy</a>
          </nav>
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}
