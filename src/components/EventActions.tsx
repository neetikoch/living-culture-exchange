"use client";
import { useEffect, useState } from "react";
import { watchUser } from "@/lib/firebase";
import {
  VillageEvent, fetchEventInterests, toggleEventInterest,
  prettyEventDate, prettyEventTime,
} from "@/lib/events";

// Step 4 (boss, 2026-12-28): Interested + Share on event cards
// (/events and home). Interested needs login; Share copies the link
// or opens the phone share sheet. Until the new Firestore rules are
// published, Interested degrades with a clear message, no crash.
export default function EventActions({ event }: { event: VillageEvent }) {
  const [user, setUser] = useState<any>(undefined);
  const [uids, setUids] = useState<string[] | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [shared, setShared] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => watchUser(setUser), []);
  useEffect(() => {
    let alive = true;
    fetchEventInterests(event.id)
      .then((list) => { if (alive) setUids(list); })
      .catch(() => { if (alive) setUids(null); }); // rules not published yet: hide count
    return () => { alive = false; };
  }, [event.id]);

  const mine = !!(user && (uids ?? []).includes(user.uid));

  const toggle = async (ev: React.MouseEvent) => {
    ev.preventDefault(); ev.stopPropagation();
    setMsg("");
    if (!user) { setNeedLogin(true); return; }
    setNeedLogin(false);
    const cur = uids ?? [];
    const next = mine ? cur.filter((x) => x !== user.uid) : [...cur, user.uid];
    setUids(next); // optimistic
    try { await toggleEventInterest(event.id, user.uid, mine, user.email); }
    catch (e: any) {
      setUids(cur); // rollback
      setMsg(String(e?.code || "").includes("permission-denied")
        ? "Interested is not switched on yet — please tell the admin to publish the new rules."
        : e?.message === "blocked" ? "You are blocked from this."
        : "Could not save. Please try again.");
    }
  };

  const share = async (ev: React.MouseEvent) => {
    ev.preventDefault(); ev.stopPropagation();
    const url = `${location.origin}/events`;
    const text = `${event.title} — ${prettyEventDate(event.date)}${event.startTime ? `, ${prettyEventTime(event.startTime)}` : ""}${event.village ? `, ${event.village}` : ""}`;
    if (navigator.share) {
      try { await navigator.share({ title: event.title, text, url }); return; } catch { /* fall through to copy */ }
    }
    try {
      await navigator.clipboard?.writeText(`${text}\n${url}`);
      setShared(true); setTimeout(() => setShared(false), 3000);
    } catch { setMsg("Could not copy the link."); }
  };

  const btn = "btn-outline min-h-0 px-3 py-1.5 text-xs uppercase tracking-[0.12em]";

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={toggle} aria-pressed={mine}
          className={`${btn} ${mine ? "neon-login bg-black/40 text-glow" : ""}`}>
          {mine ? "★ Interested" : "☆ Interested"}{uids ? ` · ${uids.length}` : ""}
        </button>
        <button type="button" onClick={share} className={btn}>
          {shared ? "Link Copied" : "Share"}
        </button>
      </div>
      {needLogin && (
        <p className="mt-2 text-xs text-cream/85">
          <a href="/login" onClick={(e) => e.stopPropagation()} className="text-glow underline">Login</a>
          {" "}to mark Interested.
        </p>
      )}
      {msg && <p className="mt-2 text-xs text-lantern">{msg}</p>}
    </div>
  );
}
