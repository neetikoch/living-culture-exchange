"use client";
import { useEffect, useRef, useState } from "react";
import { text } from "@/lib/text";

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let raf = 0;
    let target = 0;
    let shown = 0;
    let running = false;
    const tick = () => {
      // ease toward the scroll target so seeks stay small and smooth
      shown += (target - shown) * 0.18;
      if (Math.abs(target - shown) < 0.002) shown = target;
      if (video.duration && Math.abs(video.currentTime - shown * video.duration) > 0.03) {
        const t = shown * video.duration;
        const v = video as HTMLVideoElement & { fastSeek?: (t: number) => void };
        if (v.fastSeek) v.fastSeek(t);
        else video.currentTime = t;
      }
      if (shown !== target) raf = requestAnimationFrame(tick);
      else running = false;
    };
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)));
      if (progress <= 0.01) {
        target = 0; shown = 0;
        if (video.paused) video.play().catch(() => {});
      } else {
        video.pause();
        target = progress;
        if (!running) { running = true; raf = requestAnimationFrame(tick); }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[220vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay muted loop playsInline preload="auto"
          poster="/posters/home.jpg"
          onProgress={(e) => {
            const v = e.currentTarget;
            if (v.buffered.length && v.duration)
              setLoaded(Math.round((v.buffered.end(v.buffered.length - 1) / v.duration) * 100));
          }}
          onCanPlay={() => setLoaded(100)}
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
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <h1 className="gold-text font-display text-5xl leading-tight drop-shadow md:text-7xl">
            {text.siteName}
          </h1>
          <p className="mt-5 text-cream/85">{text.tagline}</p>
          <a href="#stories" className="btn-outline mt-10 bg-black/30 backdrop-blur-sm">
            {text.enter}
          </a>
          <p className="absolute bottom-8 text-[10px] uppercase tracking-[0.35em] text-cream/70">
            {text.scroll}
          </p>
        </div>
      </div>
    </section>
  );
}
