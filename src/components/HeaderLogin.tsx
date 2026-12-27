"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { watchUser, logout } from "@/lib/firebase";
import { ADMIN_UID, watchReports, watchNotifications, watchSiteErrors } from "@/lib/posts";
import { loadProfile, ensureProfile } from "@/lib/profile";
import { checkEventReminders } from "@/lib/events";
export default function HeaderLogin() {
  const [user, setUser] = useState<any>(undefined);
  const [saved, setSaved] = useState<any>({});
  const [profileReady, setProfileReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [reportCount, setReportCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [errorToast, setErrorToast] = useState(false);
  const prevErrors = useRef<number | null>(null);
  const [toast, setToast] = useState(false);
  const [unread, setUnread] = useState(0);
  const [notifToast, setNotifToast] = useState("");
  const prevUnread = useRef<number | null>(null);
  const ref = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const prevReports = useRef<number | null>(null);
  const cacheProfile = (uid: string, pr: any) => {
    try {
      const prev = JSON.parse(localStorage.getItem("lce-user") || "null") || {};
      if (prev.uid === uid) localStorage.setItem("lce-user", JSON.stringify({ ...prev, profileName: pr?.name || "", profilePhoto: pr?.photo || "" }));
    } catch {}
  };
  useEffect(() => {
    // Show the last signed-in name/bell instantly instead of "···" while
    // Firebase Auth wakes up; the real auth state replaces it right after.
    try {
      const cached = JSON.parse(localStorage.getItem("lce-user") || "null");
      if (cached?.uid) {
        setUser(cached);
        if (cached.profileName) { setSaved({ name: cached.profileName, photo: cached.profilePhoto || cached.photoURL || "" }); setProfileReady(true); }
        loadProfile(cached.uid).then((pr) => { setSaved(pr); setProfileReady(true); cacheProfile(cached.uid, pr); }).catch(() => setProfileReady(true));
      }
    } catch {}
    return watchUser((u) => {
      setUser(u);
      if (u) {
        try { const prev = JSON.parse(localStorage.getItem("lce-user") || "null") || {}; localStorage.setItem("lce-user", JSON.stringify({ ...(prev.uid === u.uid ? prev : {}), uid: u.uid, displayName: u.displayName, photoURL: u.photoURL })); } catch {}
        ensureProfile(u.uid, u.displayName, u.photoURL);
        loadProfile(u.uid).then((pr) => { setSaved(pr); setProfileReady(true); cacheProfile(u.uid, pr); }).catch(() => setProfileReady(true));
      } else {
        try { localStorage.removeItem("lce-user"); } catch {}
        setSaved({}); setProfileReady(false);
      }
    });
  }, []);
  // Admin only: live report count for the badge, toast on a new report.
  useEffect(() => {
    if (user?.uid !== ADMIN_UID) { setReportCount(0); prevReports.current = null; return; }
    return watchReports((reports) => {
      setReportCount(reports.length);
      if (prevReports.current !== null && reports.length > prevReports.current) {
        setToast(true);
        setTimeout(() => setToast(false), 8000);
      }
      prevReports.current = reports.length;
    });
  }, [user?.uid]);
  // Admin only: live site-error count; toast when a new problem lands.
  useEffect(() => {
    if (user?.uid !== ADMIN_UID) { setErrorCount(0); prevErrors.current = null; return; }
    return watchSiteErrors((items) => {
      setErrorCount(items.length);
      if (prevErrors.current !== null && items.length > prevErrors.current) {
        setErrorToast(true);
        setTimeout(() => setErrorToast(false), 8000);
      }
      prevErrors.current = items.length;
    });
  }, [user?.uid]);
  // Event reminder (step 5): once per login, check interested events
  // happening tomorrow and create the reminder notification.
  const remindedFor = useRef("");
  useEffect(() => {
    if (!user?.uid || remindedFor.current === user.uid) return;
    remindedFor.current = user.uid;
    checkEventReminders(user.uid, user.email);
  }, [user?.uid]);
  // Live unread notifications for the bell badge; toast on a new one.
  useEffect(() => {
    if (!user?.uid) { setUnread(0); prevUnread.current = null; return; }
    return watchNotifications(user.uid, (items) => {
      const count = items.filter((n) => !n.read).length;
      setUnread(count);
      if (prevUnread.current !== null && count > prevUnread.current) {
        const newest = items.find((n) => !n.read);
        setNotifToast(newest ? `${newest.fromName} ${newest.type === "love" ? "loved your story" : newest.type === "comment" ? "commented on your story" : newest.type === "event" ? `— ${newest.postTitle || "event"} is tomorrow` : "started following you"}` : "New notification");
        setTimeout(() => setNotifToast(""), 8000);
      }
      prevUnread.current = count;
    });
  }, [user?.uid]);
  useEffect(() => {
    const onPhoto = (e: Event) => { const photo = (e as CustomEvent).detail; if (photo) setSaved((prev: any) => ({ ...prev, photo })); };
    window.addEventListener("lce-profile-photo", onPhoto);
    return () => window.removeEventListener("lce-profile-photo", onPhoto);
  }, []);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  // Close on route change and on hash scroll (e.g. My Stories -> /profile#stories
  // while already on /profile does not reload the page, so the menu stayed open).
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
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
  const emailLike = (v?: string | null) => !v || v.includes("@") || (!!user.email && v === user.email.split("@")[0]);
  const profileName = !emailLike(saved.name) ? saved.name : "";
  const fallbackName = !emailLike(user.displayName) ? user.displayName : "";
  const shownName = profileName || (profileReady ? (fallbackName || "Profile") : "");
  const item = "liquid-glass mt-2 block w-full rounded-full border border-white/40 bg-black/40 px-4 py-2.5 text-left text-[11px] uppercase tracking-[0.14em] text-cream backdrop-blur-xl hover:bg-white/10";
  return (
    <span ref={ref} className="login-box relative flex shrink-0 items-center gap-1.5 md:gap-2">
      <a href="/notifications" aria-label={unread > 0 ? `${unread} unread notifications` : "Notifications"} className="btn-outline neon-login relative !flex items-center justify-center px-1.5 py-1 md:px-3 md:py-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        {unread > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-lantern px-1 text-[10px] font-bold tracking-normal text-forest shadow-[0_0_10px_rgba(212,175,95,0.9)]">{unread > 99 ? "99+" : unread}</span>}
      </a>
      <button onClick={() => setOpen(!open)} className="btn-outline neon-login relative !flex !flex-row items-center gap-1 whitespace-nowrap px-2 py-1 text-[8px] tracking-[0.08em] md:gap-2.5 md:px-4 md:py-2 md:text-[9px] md:tracking-[0.18em]">
        {(saved.photo || user.photoURL) ? <img src={saved.photo || user.photoURL} alt="" className="h-[18px] w-[18px] shrink-0 rounded-full object-cover ring-1 ring-lantern md:h-6 md:w-6" /> : !shownName && <span aria-hidden="true" className="h-[18px] w-[18px] shrink-0 animate-pulse rounded-full bg-white/25 ring-1 ring-lantern/50 md:h-6 md:w-6" />}
        {shownName ? <>{shownName.split(" ")[0]} ▾</> : <span aria-label="Loading profile" className="inline-block h-2 w-10 animate-pulse rounded-full bg-white/30 md:w-12" />}
        {user.uid === ADMIN_UID && reportCount + errorCount > 0 && <span aria-label={`${reportCount} reports, ${errorCount} site problems`} className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-lantern shadow-[0_0_10px_rgba(212,175,95,0.9)] ring-2 ring-forest" />}
      </button>
      {notifToast && (
        <a href="/notifications" className="fixed bottom-24 left-1/2 z-[70] flex max-w-[92vw] -translate-x-1/2 items-center gap-3 truncate whitespace-nowrap rounded-full border border-lantern/70 bg-black/40 px-5 py-3 text-sm normal-case tracking-normal text-cream shadow-[0_0_40px_rgba(212,175,95,0.45)] backdrop-blur-md">
          {notifToast}
        </a>
      )}
      {errorToast && (
        <a href="/admin" className="fixed bottom-40 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full border border-lantern/70 bg-black/40 px-5 py-3 text-sm normal-case tracking-normal text-cream shadow-[0_0_40px_rgba(212,175,95,0.45)] backdrop-blur-md">
          Site problem detected
          <span className="rounded-full bg-lantern px-2 py-0.5 text-[11px] font-bold text-forest">{errorCount}</span>
        </a>
      )}
      {toast && (
        <a href="/admin" className="fixed bottom-24 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full border border-lantern/70 bg-black/40 px-5 py-3 text-sm normal-case tracking-normal text-cream shadow-[0_0_40px_rgba(212,175,95,0.45)] backdrop-blur-md">
          New report received
          <span className="rounded-full bg-lantern px-2 py-0.5 text-[11px] font-bold text-forest">{reportCount}</span>
        </a>
      )}
      {open && (
        <span onClick={(e) => { if ((e.target as HTMLElement).closest("a,button")) setOpen(false); }} className="absolute right-0 top-[calc(100%+10px)] z-[100] block w-56 rounded-2xl border border-white/50 bg-black/55 p-2 shadow-[0_0_30px_rgba(52,217,165,0.35)] backdrop-blur-2xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
          <span className="block px-4 pb-2 pt-2">
            <span className="block font-display text-base normal-case tracking-normal text-lantern">{shownName || <span aria-label="Loading profile" className="inline-block h-3 w-24 animate-pulse rounded-full bg-white/25" />}</span>
            {saved.username && <span className="block text-[11px] normal-case tracking-normal text-glow">@{saved.username}</span>}
          </span>
          <a className={item} href="/profile">My Profile</a>
          <a className={item + " !flex items-center justify-between"} href="/notifications">Notifications{unread > 0 && <span className="rounded-full bg-lantern px-2 py-0.5 text-[11px] font-bold tracking-normal text-forest">{unread}</span>}</a>
          <a className={item} href="/profile/edit">Edit Profile</a>
          <a className={item} href="/profile/edit#photo">Upload Profile Picture</a>
          <a className={item} href="/write">Write Your Story</a>
          <a className={item} href="/profile#stories">My Stories</a>
          {user.uid === ADMIN_UID && <a className={item + " !flex items-center justify-between"} href="/admin">Admin{reportCount + errorCount > 0 && <span className="rounded-full bg-lantern px-2 py-0.5 text-[11px] font-bold tracking-normal text-forest">{reportCount + errorCount}</span>}</a>}
          <button className={item} onClick={async () => { await logout(); location.href = "/"; }}>Logout</button>
        </span>
      )}
    </span>
  );
}
