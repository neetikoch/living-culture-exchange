"use client";
import { useEffect, useState } from "react";
import { VillageEvent, fetchEvent, eventStatus, prettyEventDate, prettyEventTime, eventStatusClass } from "@/lib/events";
import EventActions from "@/components/EventActions";

export default function EventClient({ id }: { id: string }) {
  const [e, setE] = useState<VillageEvent | null | undefined>(undefined);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { fetchEvent(id).then(setE).catch(() => setE(null)); }, [id]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  return (
    <main className="relative mx-auto min-h-screen max-w-3xl px-4 pb-32 pt-28 sm:px-6">
      <div className="fixed inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(rgba(4,16,11,.55),rgba(4,16,11,.88)),url(/events-bg.webp)" }} />
      {e === undefined ? (
        <div className="liquid-glass p-5 backdrop-blur-sm" aria-busy="true">
          <span className="skeleton block h-48 w-full rounded-2xl" />
          <span className="skeleton mt-5 block h-7 w-2/3 rounded-full" />
          <span className="skeleton mt-3 block h-4 w-1/2 rounded-full" />
          <span className="skeleton mt-3 block h-4 w-3/4 rounded-full" />
        </div>
      ) : e === null ? (
        <div className="liquid-glass p-8 text-center backdrop-blur-sm">
          <p className="font-display text-2xl text-cream">Event not found</p>
          <a href="/events" className="btn-outline mt-5 inline-block">See all events</a>
        </div>
      ) : (
        <article className="liquid-glass overflow-hidden p-4 backdrop-blur-sm sm:p-6">
          <img src={e.image || "/events-bg.webp"} alt="" className="h-52 w-full rounded-2xl object-cover sm:h-72" />
          <span className={`mt-5 inline-block rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${eventStatusClass(eventStatus(e.date, e.endTime, e.endDate))}`}>{eventStatus(e.date, e.endTime, e.endDate)}</span>
          <h1 className="mt-3 font-display text-3xl leading-snug text-cream sm:text-4xl">{e.title}</h1>
          {(() => {
            const start = new Date(`${e.date}T${e.startTime || "00:00"}:00+06:00`).getTime();
            const diff = start - now;
            const end = new Date(`${e.endDate && e.endDate > e.date ? e.endDate : e.date}T${e.endTime || "23:59"}:00+06:00`).getTime();
            if (diff <= 0 && now <= end) return <p className="mt-4 font-display text-xl text-glow">Happening now</p>;
            if (diff <= 0) return <p className="mt-4 text-glow">Event Ended</p>;
            const d = Math.floor(diff / 86400000), h = Math.floor(diff / 3600000) % 24,
              m = Math.floor(diff / 60000) % 60, sec = Math.floor(diff / 1000) % 60;
            const parts = [d ? `${d} day${d > 1 ? "s" : ""}` : "", h ? `${h} hr` : "", `${m} min`, `${sec} sec`].filter(Boolean);
            return <p className="mt-4 font-display text-xl text-glow">Starts in {parts.join(" ")}</p>;
          })()}
          <p className="mt-3 text-lantern">{prettyEventDate(e.date)}{e.endDate && e.endDate > e.date && <> – {prettyEventDate(e.endDate)}</>}{e.startTime && <> · {prettyEventTime(e.startTime)}{e.endTime && <> – {prettyEventTime(e.endTime)}</>}</>}</p>
          {(e.place || e.village || e.upazila || e.district) && <p className="mt-2 text-cream/90">{[e.place, e.village, e.upazila, e.district, e.country].filter(Boolean).join(", ")}</p>}
          {e.organizer && <p className="mt-1 text-cream/75">Organizer: {e.organizer}</p>}
          <p className="mt-1 text-glow">{e.freeEntry === false ? (e.entryText || "Paid entry") : `Free entry${e.entryText ? ` · ${e.entryText}` : ""}`}</p>
          {e.description && <p className="mt-4 whitespace-pre-line leading-relaxed text-cream/90">{e.description}</p>}
          <p className="mt-4 text-xs text-cream/60">by {e.author}</p>
          <EventActions event={e} />
        </article>
      )}
    </main>
  );
}
