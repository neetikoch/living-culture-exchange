"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { fetchAllPosts, fetchReports, updatePost, deletePost, ADMIN_UID, type Post } from "@/lib/posts";
export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [undoId, setUndoId] = useState<string | null>(null);
  const load = () => { fetchAllPosts().then(async (all) => {
    const old = all.filter((x) => x.deleted && Date.now() - (x.deletedAt || 0) >= 3600000);
    await Promise.all(old.map((x) => deletePost(x.id).catch(() => {})));
    setPosts(all.filter((x) => !old.includes(x)));
  }).catch(() => {}); fetchReports().then(setReports).catch(() => {}); };
  useEffect(() => watchUser((u) => { setUser(u); if (u?.uid === ADMIN_UID) load(); }), []);
  const reportedIds = new Set(reports.map((r) => r.postId));
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 pb-24 pt-32">
      <PageVideo name="profile" />
      <h1 className="gold-text text-center font-display text-6xl">Admin</h1>
      {user?.uid !== ADMIN_UID ? <p className="mt-10 text-center text-cream/75">Only the admin can open this page.</p> : (
        <>
          <p className="mt-4 text-center text-sm text-glow">{reports.length} reports · {posts.length} stories</p>
          <div className="mt-10 grid gap-4">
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
