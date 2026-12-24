"use client";
import { useEffect, useRef, useState } from "react";
import { watchUser, logout } from "@/lib/firebase";
import { ADMIN_UID } from "@/lib/posts";
import { loadProfile, ensureProfile } from "@/lib/profile";
export default function HeaderLogin() {
  const [user, setUser] = useState<any>(undefined);
  const [saved, setSaved] = useState<any>({});
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => watchUser((u) => { setUser(u); if (u) { ensureProfile(u.uid, u.displayName, u.photoURL); loadProfile(u.uid).then(setSaved); } }), []);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  if (user === undefined) return (
    <span className="login-box shrink-0">
      <span className="btn-outline neon-login whitespace-nowrap px-2.5 py-1 opacity-70">···</span>
    </span>
  );
  if (!user) return (
    <span className="login-box shrink-0">
      <a href="/login" className="btn-outline neon-login whitespace-nowrap px-2.5 py-1">Login</a>
    </span>
  );
  const item = "block w-full px-4 py-2.5 text-left text-[11px] uppercase tracking-[0.14em] text-cream/90 hover:bg-white/10 rounded-xl";
  return (
    <span ref={ref} className="login-box relative shrink-0">
      <button onClick={() => setOpen(!open)} className="btn-outline neon-login flex items-center gap-2 whitespace-nowrap px-2.5 py-1">
        {(saved.photo || user.photoURL) && <img src={saved.photo || user.photoURL} alt="" className="h-5 w-5 rounded-full object-cover ring-1 ring-lantern" />}
        {(saved.name || user.displayName || "Profile").split(" ")[0]} ▾
      </button>
      {open && (
        <span className="absolute right-0 top-[calc(100%+10px)] z-50 block w-56 rounded-2xl border border-white/50 bg-black/30 p-2 shadow-[0_0_30px_rgba(52,217,165,0.35)] backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
          <span className="block px-4 pb-2 pt-2">
            <span className="block font-display text-base normal-case tracking-normal text-lantern">{saved.name || user.displayName}</span>
            <span className="block truncate text-[10px] normal-case tracking-normal text-cream/60">{user.email}</span>
          </span>
          <a className={item} href="/profile">My Profile</a>
          <a className={item} href="/profile/edit">Edit Profile</a>
          <a className={item} href="/profile/edit#photo">Upload Profile Picture</a>
          <a className={item} href="/write">Write Your Story</a>
          <a className={item} href="/profile#stories">My Stories</a>
          {user.uid === ADMIN_UID && <a className={item} href="/admin">Admin</a>}
          <button className={item} onClick={async () => { await logout(); location.href = "/"; }}>Logout</button>
        </span>
      )}
    </span>
  );
}
