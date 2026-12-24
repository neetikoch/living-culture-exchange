"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { fetchAllPosts, fetchReports, updatePost, deletePost, ADMIN_UID, type Post } from "@/lib/posts";
export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const load = () => { fetchAllPosts().then(setPosts).catch(() => {}); fetchReports().then(setReports).catch(() => {}); };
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
                  <a href={`/stories/${p.id}`} className="font-display text-xl text-gold">{p.title}</a>{p.hidden && <span className="text-sm text-gold">(hidden)</span>}
                  <p className="text-sm text-cream/70">by {p.author} · {p.village}, {p.district}{reportedIds.has(p.id) ? " · reported" : ""}</p>
                </div>
                <span className="flex shrink-0 gap-2">
                  <button className="btn-outline" onClick={async () => { await updatePost(p.id, { hidden: !p.hidden }); load(); }}>{p.hidden ? "Show" : "Hide"}</button>
                  <button className="btn-outline" onClick={async () => { if (confirm("Delete this story forever?")) { await deletePost(p.id); load(); } }}>Delete</button>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
