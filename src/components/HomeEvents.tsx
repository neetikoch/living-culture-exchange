"use client";
import { useEffect, useState } from "react";
import {
  VillageEvent, fetchEvents, eventStatus,
  prettyEventDate, prettyEventTime, eventStatusClass,
} from "@/lib/events";
import EventActions from "@/components/EventActions";

// Step 3 (boss, 2026-12-27): upcoming village events on the home page,
// soonest first, status by Bangladesh date. No upcoming events -> the
// whole section hides after loading (no empty box on home).
export default function HomeEvents() {
  const [events, setEvents] = useState<VillageEvent[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetchEvents()
      .then((all) => {
        if (!alive) return;
        setEvents(all.filter((e) => eventStatus(e.date) !== "Event Ended").slice(0, 6));
      })
      .catch(() => { if (alive) setEvents([]); });
    return () => { alive = false; };
  }, []);

  if (events !== null && events.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 pb-28" aria-label="Upcoming Events">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="gold-text neon-heading font-display text-4xl">Upcoming Events</h2>
        <a href="/events" className="btn-outline neon-login bg-black/40">See all events</a>
      </div>

      {events === null ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3" aria-label="Loading events" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="liquid-glass overflow-hidden p-3 backdrop-blur-md sm:p-4">
              <span className="skeleton block h-24 w-full rounded-2xl sm:h-32" />
              <span className="skeleton mt-4 block h-5 w-3/4 rounded-full" />
              <span className="skeleton mt-3 block h-4 w-1/2 rounded-full" />
              <span className="skeleton mt-3 block h-4 w-2/3 rounded-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
          {events.map((e) => {
            const status = eventStatus(e.date);
            return (
              <a key={e.id} href="/events" className="liquid-glass group relative block overflow-hidden p-3 backdrop-blur-md sm:p-4">
                {e.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={e.image} alt="" loading="lazy" decoding="async"
                    className="h-24 w-full rounded-2xl sm:h-32 object-cover transition duration-500 group-hover:scale-[1.02]" />
                ) : (
                  <img src="/events-bg.webp" alt="" loading="lazy" decoding="async"
                    className="h-24 w-full rounded-2xl sm:h-32 object-cover transition duration-500 group-hover:scale-[1.02]" />
                )}
                <div className="mt-4">
                  <span className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${eventStatusClass(status)}`}>
                    {status}
                  </span>
                </div>
                <h3 className="mt-2 line-clamp-2 font-display text-base leading-snug sm:text-xl text-cream">{e.title}</h3>
                <p className="mt-1.5 text-xs text-lantern sm:text-sm">
                  {prettyEventDate(e.date)}
                  {e.startTime && <> · {prettyEventTime(e.startTime)}{e.endTime && <> – {prettyEventTime(e.endTime)}</>}</>}
                </p>
                {(e.place || e.village || e.district) && (
                  <p className="mt-1 line-clamp-1 text-xs text-cream/85 sm:text-sm">{[e.place, e.village, e.district].filter(Boolean).join(", ")}</p>
                )}
                <p className="mt-1 text-xs text-glow sm:text-sm">
                  {e.freeEntry === false ? (e.entryText || "Paid entry") : `Free entry${e.entryText ? ` · ${e.entryText}` : ""}`}
                </p>
                <EventActions event={e} />
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
