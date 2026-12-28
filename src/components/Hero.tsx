"use client";
import { useEffect, useState } from "react";
import { text } from "@/lib/text";

export default function Hero() {
  const [loaded, setLoaded] = useState(0);
  useEffect(() => { const t = setTimeout(() => setLoaded(100), 4000); return () => clearTimeout(t); }, []);
  return (
    <section className="relative min-h-[112svh] overflow-hidden md:min-h-screen">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay muted loop playsInline preload="metadata"
        poster="/posters/home.jpg"
        onProgress={(e) => {
          const v = e.currentTarget;
          if (v.buffered.length && v.duration)
            setLoaded(Math.round((v.buffered.end(v.buffered.length - 1) / v.duration) * 100));
        }}
        onCanPlay={() => setLoaded(100)}
        onPlaying={() => setLoaded(100)}
      >
        <source src="/videos/home-mobile.mp4" media="(max-width: 768px)" />
        <source src="/videos/home.mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-[#04100b]" />
      {loaded < 100 && (
        <div className="absolute right-5 top-20 text-[11px] uppercase tracking-[0.3em] text-lantern">
          {loaded}%
        </div>
      )}
      <div className="relative z-10 flex min-h-[112svh] flex-col items-center justify-center px-6 py-24 text-center md:min-h-screen">
        <div className="liquid-glass neon-login bg-black/25 px-5 py-8 backdrop-blur-sm md:px-14">
        <span className="logo-anim mb-5"><img src="/logo.png" alt="Living Culture Exchange logo" width={140} height={140} className="block h-[140px] w-[140px] opacity-60 backdrop-blur-[2px]" /></span>
        <h1 className="gold-text whitespace-nowrap font-display text-[clamp(1.55rem,6.8vw,4.5rem)] leading-tight drop-shadow">
          {text.siteName}
        </h1>
        <p className="mt-5 text-cream/85">{text.tagline}</p>
        <p className="mx-auto mt-3 max-w-[82vw] sm:max-w-xl text-cream/75">Festivals, food, dress and traditions — told by the people who live them.</p>
        <a href="#categories" className="btn-outline mt-10 bg-black/30 backdrop-blur-sm">
          Explore Culture
        </a>
        </div>
        <p className="mt-8 text-[10px] uppercase tracking-[0.35em] text-cream/70">
          {text.scroll}
        </p>
      </div>
    </section>
  );
}
