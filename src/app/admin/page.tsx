"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { fetchAllPosts, fetchReports, watchReports, dismissReport, watchSiteErrors, deleteSiteError, clearSiteErrors, fetchBlocked, setBlocked, updatePost, deletePost, ADMIN_UID, type Post } from "@/lib/posts";
import { loadAllProfiles } from "@/lib/profile";
export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [reports, setReports] = useState<any[]>([]); const [siteErrors, setSiteErrors] = useState<any[]>([]); const [users, setUsers] = useState<any[]>([]); const [blocked, setBlockedList] = useState<string[]>([]); const [showUsers, setShowUsers] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [undoId, setUndoId] = useState<string | null>(null);
  const load = () => { fetchAllPosts().then(async (all) => {
    const old = all.filter((x) => x.deleted && Date.now() - (x.deletedAt || 0) >= 3600000);
    await Promise.all(old.map((x) => deletePost(x.id).catch(() => {})));
    setPosts(all.filter((x) => !old.includes(x)));
  }).catch(() => {}); fetchReports().then(setReports).catch(() => {}); fetchBlocked().then(setBlockedList).catch(() => {}); loadAllProfiles().then((m) => { const list = Object.entries(m).map(([uid, pr]: any) => ({ uid, ...pr })); fetchAllPosts().then((all) => { all.forEach((x) => { if (x.authorId && !list.some((u:any)=>u.uid===x.authorId)) list.push({ uid: x.authorId, name: x.author, village: x.village, district: x.district, photo: x.authorPhoto }); }); setUsers(list); }).catch(() => setUsers(list)); }).catch(() => {}); };
  useEffect(() => watchUser((u) => { setUser(u); if (u?.uid === ADMIN_UID) load(); }), []);
  // Live reports so a new one appears here without reloading.
  useEffect(() => {
    if (user?.uid !== ADMIN_UID) return;
    const offReports = watchReports(setReports);
    const offErrors = watchSiteErrors(setSiteErrors);
    return () => { offReports(); offErrors(); };
  }, [user?.uid]);
  const reportedIds = new Set(reports.map((r) => r.postId));
  const postById = new Map(posts.map((p) => [p.id, p]));
  const nameById = new Map(users.map((u: any) => [u.uid, u.name]));
  const when = (r: any) => {
    const ms = (r.createdAt?.seconds || 0) * 1000;
    if (!ms) return "";
    const mins = Math.floor((Date.now() - ms) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
    return new Date(ms).toLocaleDateString();
  };
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 pb-24 pt-32">
      <PageVideo name="profile" />
      <h1 className="gold-text text-center font-display text-6xl">Admin</h1>
      {user?.uid !== ADMIN_UID ? <p className="mt-10 text-center text-cream/75">Only the admin can open this page.</p> : (
        <>
          <p className="mt-4 text-center text-sm text-glow">{reports.length} reports · {siteErrors.length} site problems · {posts.length} stories</p>
          <h2 className="gold-text mt-10 flex items-center gap-3 font-display text-3xl">Reports{reports.length > 0 && <span className="rounded-full bg-lantern px-2.5 py-0.5 text-sm font-bold text-forest">{reports.length}</span>}</h2>
          <div className="mt-4 grid gap-4">
            {reports.map((r) => {
              const p = postById.get(r.postId);
              return (
                <div key={r.id} className="liquid-glass flex items-center justify-between gap-4 p-5">
                  <div>
                    <a href={`/stories/${r.postId}`} className="font-display text-xl text-gold">{p ? p.title : "Reported story"}</a>
                    <p className="text-sm text-cream/70">reported by {nameById.get(r.reporterId) || "a member"}{when(r) ? ` · ${when(r)}` : ""}{p ? ` · by ${p.author}` : ""}</p>
                  </div>
                  <span className="flex shrink-0 gap-2">
                    {p && <button className="btn-outline" onClick={async () => { await updatePost(p.id, { hidden: !p.hidden }); load(); }}>{p.hidden ? "Show" : "Hide"}</button>}
                    <button className="btn-outline neon-login" onClick={async () => { await dismissReport(r.id); setReports(reports.filter((x) => x.id !== r.id)); }}>Dismiss</button>
                  </span>
                </div>
              );
            })}
            {reports.length === 0 && <p className="text-sm text-cream/60">No reports. All clear.</p>}
          </div>
          <h2 className="gold-text mt-10 flex items-center gap-3 font-display text-3xl">Site Problems{siteErrors.length > 0 && <span className="rounded-full bg-lantern px-2.5 py-0.5 text-sm font-bold text-forest">{siteErrors.length}</span>}</h2>
          {siteErrors.length > 0 && <button className="btn-outline neon-login mt-4" onClick={async () => { await clearSiteErrors(siteErrors); setSiteErrors([]); }}>Clear all</button>}
          <div className="mt-4 grid gap-4">
            {siteErrors.map((e) => (
              <div key={e.id} className="liquid-glass flex items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="font-display text-xl text-gold">{e.type === "slow" ? "Slow load" : "Error"}</p>
                  <p className="break-words text-sm text-cream/85">{e.message}</p>
                  <p className="text-sm text-cream/70">{e.page}{when(e) ? ` · ${when(e)}` : ""}</p>
                </div>
                <button className="btn-outline shrink-0" onClick={async () => { await deleteSiteError(e.id); setSiteErrors(siteErrors.filter((x) => x.id !== e.id)); }}>Delete</button>
              </div>
            ))}
            {siteErrors.length === 0 && <p className="text-sm text-cream/60">No site problems. All clear.</p>}
          </div>
          <button className="btn-outline neon-login mt-10" onClick={() => setShowUsers(!showUsers)}>Users · {users.length} {showUsers ? "▲" : "▼"}</button>
          {showUsers && <div data-lenis-prevent className="mt-4 grid max-h-[60vh] gap-4 overflow-y-auto overscroll-contain pr-1">
            {users.map((u) => (
              <div key={u.uid} className="liquid-glass flex items-center justify-between gap-4 p-5">
                <div><a href={`/people/${u.uid}`} className="font-display text-xl text-gold underline decoration-gold/40 underline-offset-4">{u.name || "User"}</a><p className="text-sm text-cream/70">{u.username ? "@" + u.username + " · " : ""}{[u.village, u.district].filter(Boolean).join(", ")}{blocked.includes(u.uid) ? " · blocked" : ""}</p></div>
                {u.uid === ADMIN_UID ? <span className="shrink-0 text-xs uppercase tracking-[0.3em] text-lantern">Admin</span> : <button className="btn-outline shrink-0" onClick={async () => { const b = blocked.includes(u.uid); await setBlocked(u.uid, !b); setBlockedList(b ? blocked.filter((x) => x !== u.uid) : [...blocked, u.uid]); }}>{blocked.includes(u.uid) ? "Unblock" : "Block"}</button>}
              </div>
            ))}
            {users.length === 0 && <p className="text-sm text-cream/60">No users yet.</p>}
          </div>}
          <h2 className="gold-text mt-10 font-display text-3xl">Stories</h2>
          <div className="mt-4 grid gap-4">
            {posts.map((p) => (
              <div key={p.id} className="liquid-glass flex items-center justify-between gap-4 p-5">
                <div>
                  <a href={`/stories/${p.id}`} className="font-display text-xl text-gold">{p.title}</a>{p.deleted ? <span className="text-sm text-gold">(deleted)</span> : p.hidden && <span className="text-sm text-gold">(hidden)</span>}
                  <p className="text-sm text-cream/70">by {p.author} · {p.village}, {p.district}{reportedIds.has(p.id) ? " · reported" : ""}</p>
                </div>
                <span className="flex shrink-0 gap-2">
                  <button className="btn-outline" onClick={async () => { await updatePost(p.id, { hidden: !p.hidden }); load(); }}>{p.hidden ? "Show" : "Hide"}</button>
                  <button className="btn-outline" onClick={() => setConfirmId(p.id)}>Delete</button>
                  {p.deleted && Date.now() - (p.deletedAt || 0) < 3600000 && <button className="btn-outline neon-login" onClick={async () => { await updatePost(p.id, { deleted: false, hidden: false, deletedAt: 0 }); load(); }}>Undo</button>}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      {undoId && (
        <div className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-4 rounded-full border border-white/60 bg-white/[0.04] px-5 py-3 shadow-[0_0_40px_rgba(52,217,165,0.35)] backdrop-blur-sm">
          <span className="text-sm">Story deleted</span>
          <button className="text-sm font-bold text-gold" onClick={async () => { await updatePost(undoId, { deleted: false, hidden: false, deletedAt: 0 }); setUndoId(null); load(); }}>Undo</button>
        </div>
      )}
      {confirmId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/25 px-6">
          <div className="w-full max-w-sm rounded-3xl border border-white/60 bg-white/[0.04] p-6 text-center shadow-[0_0_40px_rgba(52,217,165,0.35),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-sm">
            <h2 className="gold-text font-display text-3xl">Delete this story?</h2>
            <p className="mt-3 text-sm text-cream/85">This cannot be undone.</p>
            <div className="mt-6 flex justify-center gap-3">
              <button className="btn-outline" onClick={() => setConfirmId(null)}>Cancel</button>
              <button className="btn-outline neon-login" onClick={async () => { await updatePost(confirmId, { deleted: true, hidden: true, deletedAt: Date.now() }); setUndoId(confirmId); setConfirmId(null); load(); setTimeout(() => setUndoId(null), 3600000); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
