"use client";
import { useEffect, useState } from "react";
import { loadAllProfiles, type Profile } from "@/lib/profile";

type Follow = { follower: string; following: string };

export default function ProfileStats({ uid, stories, follows }: { uid: string; stories: number | null; follows: Follow[] }) {
  const [open, setOpen] = useState<null | "followers" | "following">(null);
  const [profiles, setProfiles] = useState<Record<string, Profile> | null>(null);

  const followerIds = follows.filter((f) => f.following === uid).map((f) => f.follower);
  const followingIds = follows.filter((f) => f.follower === uid).map((f) => f.following);
  const listIds = open === "followers" ? followerIds : followingIds;

  useEffect(() => {
    if (open && !profiles) loadAllProfiles().then(setProfiles).catch(() => setProfiles({}));
  }, [open, profiles]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const scrollToStories = () => document.getElementById("stories")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const card = "liquid-glass neon-card flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap !rounded-full px-2 py-2 sm:gap-2 sm:px-4";
  const num = "gold-text font-display text-base leading-none sm:text-xl";
  const label = "text-[9px] uppercase tracking-[0.08em] text-glow sm:text-[11px] sm:tracking-[0.15em]";

  return (
    <>
      <div className="mx-auto mt-6 grid w-full max-w-md grid-cols-3 items-center gap-1.5 sm:gap-2">
        <button type="button" onClick={scrollToStories} className={card} aria-label="Stories">
          <span className={num}>{stories ?? "–"}</span>
          <span className={label}>{stories === 1 ? "Story" : "Stories"}</span>
        </button>
        <button type="button" onClick={() => setOpen("followers")} className={card} aria-label="Followers">
          <span className={num}>{followerIds.length}</span>
          <span className={label}>Followers</span>
        </button>
        <button type="button" onClick={() => setOpen("following")} className={card} aria-label="Following">
          <span className={num}>{followingIds.length}</span>
          <span className={label}>Following</span>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-6" onClick={() => setOpen(null)}>
          <div
            role="dialog" aria-modal="true" aria-label={open === "followers" ? "Followers" : "Following"}
            className="liquid-glass neon-login max-h-[80vh] w-full max-w-md overflow-y-auto bg-black/50 px-6 py-6 backdrop-blur-md backdrop-saturate-150 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="gold-text font-display text-3xl">{open === "followers" ? "Followers" : "Following"}</h2>
              <button type="button" onClick={() => setOpen(null)} aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-lantern/60 text-lg text-lantern">✕</button>
            </div>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-glow">{listIds.length} {listIds.length === 1 ? "person" : "people"}</p>
            <div className="mt-5 flex flex-col gap-3 text-left">
              {!profiles && <p className="py-4 text-center text-sm text-cream/70">Loading...</p>}
              {profiles && listIds.length === 0 && (
                <p className="py-4 text-center text-sm text-cream/70">
                  {open === "followers" ? "No followers yet." : "Not following anyone yet."}
                </p>
              )}
              {profiles && listIds.map((pid) => {
                const p = profiles[pid] || {};
                return (
                  <a key={pid} href={`/people/${pid}`} className="liquid-glass neon-card flex items-center gap-4 px-4 py-3">
                    {p.photo
                      ? <img loading="lazy" decoding="async" src={p.photo} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-lantern" />
                      : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-lantern font-display text-xl text-lantern">{(p.name || "?")[0]}</span>}
                    <span className="min-w-0">
                      <span className="block truncate font-display text-lg leading-tight">{p.name || "Member"}</span>
                      {p.username && <span className="block truncate text-xs text-glow">@{p.username}</span>}
                      {(p.village || p.district) && <span className="block truncate text-xs text-cream/65">{[p.village, p.district].filter(Boolean).join(", ")}</span>}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
