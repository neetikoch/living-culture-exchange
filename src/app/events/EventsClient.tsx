"use client";
import { useEffect, useState } from "react";

// Step 1 (boss, 2026-12-27): Events page shell with the chosen
// culture-mix background photo, clear liquid glass, skeleton loading
// only (no empty-text flash), then the empty state. Event posting,
// interested, reminder and auto-delete come in later steps.
export default function EventsClient() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="relative mx-auto min-h-screen max-w-7xl px-6 pb-28 pt-32">
      {/* Background photo chosen by boss; later replaced by her video. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/events-bg.webp"
        alt=""
        aria-hidden="true"
        className="fixed inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-black/60 via-[#04100b]/55 to-black/75" />

      <div className="liquid-glass mx-auto max-w-2xl px-6 py-10 text-center backdrop-blur-md">
        <p className="text-[11px] uppercase tracking-[0.4em] text-glow">Living Culture Exchange</p>
        <h1 className="gold-text mt-3 font-display text-6xl leading-tight">Events</h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-cream/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.8)]">
          Village programmes announced before they happen — so everyone
          knows the date, time and place in advance.
        </p>
      </div>

      <section className="mx-auto mt-14 max-w-5xl">
        <h2 className="gold-text neon-heading mb-8 text-center font-display text-4xl">
          Upcoming Events
        </h2>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading events" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className="liquid-glass overflow-hidden p-4 backdrop-blur-md">
                <span className="skeleton block h-40 w-full rounded-2xl" />
                <span className="skeleton mt-4 block h-5 w-3/4 rounded-full" />
                <span className="skeleton mt-3 block h-4 w-1/2 rounded-full" />
                <span className="skeleton mt-3 block h-4 w-2/3 rounded-full" />
                <span className="skeleton mt-5 block h-9 w-32 rounded-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="liquid-glass mx-auto max-w-xl px-6 py-12 text-center backdrop-blur-md">
            <p className="font-display text-3xl text-cream">No events yet</p>
            <p className="mx-auto mt-3 max-w-sm leading-relaxed text-cream/85">
              When a village programme is announced, it will appear here
              before the day — with its date, time and place.
            </p>
            <a href="/stories" className="btn-outline neon-login mt-7 inline-block bg-black/40">
              Explore Stories
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
