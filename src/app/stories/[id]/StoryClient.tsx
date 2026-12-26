"use client";
import { useEffect, useState } from "react";
import { sampleStories } from "@/lib/stories";
import { fetchPost, deletePost, reportPost, fetchLoves, toggleLove, fetchComments, addComment, deleteComment, ADMIN_UID, type Comment, fetchSaves, toggleSave, linkError } from "@/lib/posts";
import { loadProfile, loadPublicProfile } from "@/lib/profile";
import { watchUser } from "@/lib/firebase";
import PageVideo from "@/components/PageVideo";
export default function StoryClient({ id, initialStory, initialComments }: { id: string; initialStory?: any; initialComments?: Comment[] | null }) {
  const [story, setStory] = useState<any>(initialStory || sampleStories.find((s) => s.id === id) || null);
  const [loading, setLoading] = useState(!initialStory && !sampleStories.some((s) => s.id === id));
  const [user, setUser] = useState<any>(null);
  const [msg, setMsg] = useState(""); const [cmsg, setCmsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false); const [confirmComment, setConfirmComment] = useState<string | null>(null);
  const [loves, setLoves] = useState<string[]>([]);
  const [comments, setComments] = useState<Comment[] | null>(initialComments ?? null); const [ctext, setCtext] = useState(""); const [savedIds, setSavedIds] = useState<string[]>([]); const [shared, setShared] = useState(false); const [menu, setMenu] = useState(false); const [sheet, setSheet] = useState(false); const [dragY, setDragY] = useState(0); const [authorPhoto, setAuthorPhoto] = useState(""); const [authorUsername, setAuthorUsername] = useState(""); const [saveMsg, setSaveMsg] = useState("");
  useEffect(() => { document.body.style.overflow = sheet ? "hidden" : ""; window.dispatchEvent(new CustomEvent("comment-sheet", { detail: sheet })); return () => { document.body.style.overflow = ""; window.dispatchEvent(new CustomEvent("comment-sheet", { detail: false })); }; }, [sheet]);
  useEffect(() => watchUser((u) => { setUser(u); if (u) fetchSaves(u.uid).then(setSavedIds).catch(() => {}); }), []);
  useEffect(() => { if (story?.authorId) loadPublicProfile(story.authorId).then((pr) => { setAuthorPhoto(pr.photo || story.authorPhoto || ""); setAuthorUsername(pr.username || ""); }).catch(() => setAuthorPhoto(story.authorPhoto || "")); }, [story?.authorId]);
  useEffect(() => { fetchComments(id).then(setComments).catch(() => setComments([])); fetchLoves(id).then(setLoves).catch(() => {}); }, [id]);
  useEffect(() => {
    if (sampleStories.some((s) => s.id === id)) { setLoading(false); return; }
    fetchPost(id).then((p) => {
      if (p) setStory({ ...p, excerpt: p.body, image: p.image || "/posters/stories.jpg" });
      else if (!initialStory) setStory(null);
      setLoading(false);
    }).catch(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return (
    <main className="relative min-h-screen px-6 pb-28 pt-28">
      <PageVideo name="stories" />
      {loading && <p className="text-center text-cream/80">Loading story...</p>}
      {!loading && !story && <p className="text-center text-cream/80">Story not found. <a className="text-glow underline" href="/stories">Back to Stories</a></p>}
      {story && (
        <article className="liquid-glass bg-black/45 backdrop-blur-[20px] backdrop-saturate-150 relative mx-auto max-w-3xl overflow-hidden">
          <img src={story.image} alt={story.title} className="h-72 w-full object-cover" />
          {story.authorId && (
                <div className="absolute right-4 top-4 z-20">
                  <button aria-label="More options" className="btn-outline bg-black/40 px-4" onClick={() => setMenu(!menu)}>⋮</button>
                  {menu && (
                    <div className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-2xl border border-white/50 bg-white/10 p-2 shadow-[0_0_30px_rgba(52,217,165,0.25),inset_0_1px_0_rgba(255,255,255,0.5)] ">
                      {user && story.authorId === user.uid && <a href={`/stories/${story.id}/edit`} className="block rounded-xl px-4 py-2.5 text-sm normal-case tracking-normal text-cream [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] hover:bg-white/15">Edit</a>}
                      {user && story.authorId === user.uid && <button className="block w-full rounded-xl px-4 py-2.5 text-left text-sm normal-case tracking-normal text-cream [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] hover:bg-white/15" onClick={() => { setMenu(false); setConfirmDelete(true); }}>Delete</button>}
                      <button className="block w-full rounded-xl px-4 py-2.5 text-left text-sm normal-case tracking-normal text-cream [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] hover:bg-white/15" onClick={async () => { setMenu(false); if (!user) { location.href = "/login"; return; } const isSaved = savedIds.includes(story.id); setSavedIds(isSaved ? savedIds.filter((x) => x !== story.id) : [...savedIds, story.id]); try { await toggleSave(story.id, user.uid, isSaved); setSaveMsg(isSaved ? "Removed from saved stories" : "Saved to your stories"); setTimeout(() => setSaveMsg(""), 3000); } catch { setSavedIds(savedIds); setSaveMsg("Could not save. Try again."); setTimeout(() => setSaveMsg(""), 3000); } }}>{savedIds.includes(story.id) ? "Saved" : "Save"}</button>
                    </div>
                  )}
                </div>
              )}
          <div className="p-6 md:p-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{story.category} · {story.village}, {story.district}</p>
            <h1 className="gold-text neon-heading mt-3 font-display text-4xl leading-tight md:text-5xl">{story.title}</h1>
            {story.authorId ? <a href={`/people/${story.authorId}`} className="mt-4 flex items-center gap-3 text-sm text-lantern">{authorPhoto ? <img src={authorPhoto} alt={story.author} className="h-8 w-8 rounded-full object-cover ring-2 ring-lantern/70" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 font-display text-sm ring-2 ring-lantern/70">{story.author?.[0] || "?"}</span>}<span>by {story.author}</span></a> : <p className="mt-3 text-sm text-lantern">by {story.author}</p>}
            <p className="mt-6 whitespace-pre-wrap text-lg leading-relaxed text-cream/85">{story.excerpt}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="/stories" className="btn-outline neon-login inline-block">Back to Stories</a>
              {story.authorId && <button className="btn-outline" onClick={async () => { if (!user) { location.href = "/login"; return; } const loved = loves.includes(user.uid); setLoves(loved ? loves.filter((x) => x !== user.uid) : [...loves, user.uid]); try { await toggleLove(story.id, user.uid, loved); } catch { setLoves(loves); } }}>{user && loves.includes(user.uid) ? "❤️" : "🤍"} Love · {loves.length}</button>}
                            {story.authorId && <button className="btn-outline" onClick={async () => { const url = location.href; if (navigator.share) { try { await navigator.share({ title: story.title, url }); } catch {} } else { await navigator.clipboard?.writeText(url); setShared(true); setTimeout(() => setShared(false), 3000); } }}>{shared ? "Link Copied" : "Share"}</button>}
                            {user && story.authorId && story.authorId !== user.uid && (
                <button className="btn-outline" onClick={async () => { await reportPost(story.id, user.uid); setMsg("Reported. Thank you."); }}>Report</button>
              )}
            </div>
            {msg && <p className="mt-4 text-sm text-glow">{msg}</p>}
            {saveMsg && <p role="status" className="fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full border border-lantern/70 bg-black/50 px-5 py-3 text-sm text-cream shadow-[0_0_40px_rgba(212,175,95,0.45)] backdrop-blur-md">{saveMsg}</p>}
            {confirmDelete && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/25 px-6">
                <div className="w-full max-w-sm rounded-3xl border border-white/60 bg-white/[0.04] p-6 text-center shadow-[0_0_40px_rgba(52,217,165,0.35),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-xl">
                  <h2 className="gold-text font-display text-3xl">Delete this story?</h2>
                  <p className="mt-3 text-sm text-cream/85">This cannot be undone.</p>
                  <div className="mt-6 flex justify-center gap-3">
                    <button className="btn-outline" onClick={() => setConfirmDelete(false)}>Cancel</button>
                    <button className="btn-outline neon-login" onClick={async () => { await deletePost(story.id); location.href = "/profile"; }}>Delete</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </article>
      )}
      {story && story.authorId && (
              <div className={`liquid-glass relative mx-auto mt-8 max-w-3xl cursor-pointer p-6 md:p-10 `} onClick={() => setSheet(true)}>
                <h2 className="gold-text font-display text-3xl">Comments{comments ? ` · ${comments.length}` : ""}</h2>
                <div className="mt-5 flex flex-col gap-4">
                  {comments === null && [0,1,2].map((i) => (<div key={i} className="liquid-glass flex animate-pulse gap-3 bg-black/30 p-4"><div className="h-11 w-11 shrink-0 rounded-full bg-white/15" /><div className="flex-1 space-y-2"><div className="h-3 w-24 rounded bg-white/20" /><div className="h-3 w-3/4 rounded bg-white/10" /></div></div>))}
                  {(comments ?? []).slice(-3).map((c) => (
                    <div key={c.id} className="liquid-glass relative flex shrink-0 gap-3 overflow-hidden bg-black/30 p-4 backdrop-blur-md backdrop-saturate-150">
                      {confirmComment === c.id && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-[inherit] bg-black/35 px-4 text-center backdrop-blur-xl" onClick={(e) => e.stopPropagation()}>
                          <p className="font-display text-lg text-cream">Delete this comment?</p>
                          <div className="flex justify-center gap-3">
                            <button className="btn-outline px-4 py-1.5 text-xs" onClick={() => setConfirmComment(null)}>Cancel</button>
                            <button className="btn-outline neon-login px-4 py-1.5 text-xs" onClick={async () => { const cid = c.id; setConfirmComment(null); await deleteComment(cid); setComments((prev) => (prev ?? []).filter((x) => x.id !== cid)); }}>Delete</button>
                          </div>
                        </div>
                      )}
                      {c.photo ? <img src={c.photo} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-moss text-glow">{c.name?.[0] || "?"}</span>}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-lantern">{c.name}</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-cream/85">{c.text}</p>
                      </div>
                      {user && (c.uid === user.uid || user.uid === ADMIN_UID) && <button className="shrink-0 text-xs text-cream/60 underline" onClick={(e) => { e.stopPropagation(); setConfirmComment(c.id); }}>Delete</button>}
                    </div>
                  ))}
                  {comments !== null && comments.length === 0 && <p className="text-sm text-cream/60">No comments yet. Be the first.</p>}
                  {(comments ?? []).length > 3 && <p className="text-center text-sm text-glow">Show more · View all {(comments ?? []).length} comments</p>}
                </div>
                {user ? (
                  <div className="mt-6 flex flex-col gap-3">
                    <textarea onClick={(e)=>e.stopPropagation()} rows={3} value={ctext} onChange={(e) => setCtext(e.target.value)} placeholder="Write a comment..." className="liquid-glass w-full rounded-2xl bg-black/40 px-4 py-3 text-sm normal-case tracking-normal text-cream placeholder:text-cream/50" />
                    {cmsg && <p className="text-sm text-glow">{cmsg}</p>}
                    <button className="btn-outline neon-login self-start bg-black/40" onClick={async () => { if (!ctext.trim()) return; const prof = await loadProfile(user.uid); const name = prof.name || user.displayName || "Someone"; const photo = prof.photo || user.photoURL || ""; const text = ctext.trim(); const lerr = await linkError(user.uid, "comment", text); if (lerr) { setCmsg(lerr); return; } setCmsg(""); const tempId = `temp-${Date.now()}`; setComments([...(comments ?? []), { id: tempId, postId: story.id, uid: user.uid, name, photo, text }]); setCtext(""); try { const cid = await addComment(story.id, user.uid, name, photo, text); setComments((prev) => (prev ?? []).map((c) => c.id === tempId ? { ...c, id: cid } : c)); } catch { setComments((prev) => (prev ?? []).filter((c) => c.id !== tempId)); setCtext(text); } }}>Post Comment</button>
                  </div>
                ) : <a href="/login" className="btn-outline mt-6 inline-block bg-black/40">Login to comment</a>}
              </div>
      )}

      {story && story.authorId && (
        <div aria-hidden={!sheet} className={`fixed inset-0 z-[70] bg-black/40 transition-opacity duration-300 ${sheet ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setSheet(false)}>
          <div className={`absolute inset-x-0 bottom-0 mx-auto flex h-[82dvh] max-h-[82dvh] w-full max-w-3xl flex-col rounded-t-[2rem] border border-[#34d9a5]/70 liquid-glass bg-black/40 backdrop-blur-2xl backdrop-saturate-150 p-6 shadow-[0_-10px_50px_rgba(52,217,165,0.55),0_0_25px_rgba(212,175,95,0.35),inset_0_1px_0_rgba(255,255,255,0.6)]  transition-transform duration-300 ease-out will-change-transform ${sheet ? "translate-y-0" : "translate-y-full"}`}
            style={dragY ? { transform: `translateY(${dragY}px)` } : undefined} onClick={(e) => e.stopPropagation()}>
            <div className="-mt-3 mb-1 cursor-grab touch-none select-none py-3 active:cursor-grabbing" data-lenis-prevent
              onPointerDown={(e) => { (e.currentTarget as any)._y = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={(e) => { const y = (e.currentTarget as any)._y; if (y != null) setDragY(Math.max(0, e.clientY - y)); }}
              onPointerUp={(e) => { (e.currentTarget as any)._y = null; if (dragY > 70) setSheet(false); setDragY(0); }}
              onPointerCancel={() => setDragY(0)}>
              <div className="mx-auto h-1.5 w-14 rounded-full bg-white/60" />
            </div>
            <div className="flex items-center justify-between">
              <h2 className="gold-text font-display text-3xl">Comments{comments ? ` · ${comments.length}` : ""}</h2>
              <button aria-label="Close comments" className="btn-outline px-4" onClick={() => setSheet(false)}>✕</button>
            </div>
            <div data-lenis-prevent className="mt-5 flex min-h-0 flex-1 touch-pan-y flex-col gap-4 overflow-y-auto overscroll-contain pr-1 [-webkit-overflow-scrolling:touch]">
              {(comments ?? []).map((c) => (
                <div key={c.id} className="liquid-glass relative flex shrink-0 gap-3 overflow-hidden bg-black/30 p-4 backdrop-blur-md backdrop-saturate-150">
                  {confirmComment === c.id && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-[inherit] bg-black/35 px-4 text-center backdrop-blur-xl" onClick={(e) => e.stopPropagation()}>
                          <p className="font-display text-lg text-cream">Delete this comment?</p>
                          <div className="flex justify-center gap-3">
                            <button className="btn-outline px-4 py-1.5 text-xs" onClick={() => setConfirmComment(null)}>Cancel</button>
                            <button className="btn-outline neon-login px-4 py-1.5 text-xs" onClick={async () => { const cid = c.id; setConfirmComment(null); await deleteComment(cid); setComments((prev) => (prev ?? []).filter((x) => x.id !== cid)); }}>Delete</button>
                          </div>
                        </div>
                      )}
                      {c.photo ? <img src={c.photo} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-moss text-glow">{c.name?.[0] || "?"}</span>}
                  <div className="min-w-0 flex-1"><p className="text-sm text-lantern">{c.name}</p><p className="mt-1 whitespace-pre-wrap text-sm text-cream/85">{c.text}</p></div>
                  {user && (c.uid === user.uid || user.uid === ADMIN_UID) && <button className="shrink-0 text-xs text-cream/60 underline" onClick={(e) => { e.stopPropagation(); setConfirmComment(c.id); }}>Delete</button>}
                </div>
              ))}
              {comments !== null && comments.length === 0 && <p className="text-sm text-cream/60">No comments yet. Be the first.</p>}
            </div>
            {user ? (
              <>
              {cmsg && <p className="mt-4 text-sm text-glow">{cmsg}</p>}
              <div className="mt-5 flex gap-3">
                <input value={ctext} onChange={(e) => setCtext(e.target.value)} placeholder="Add a comment..." className="liquid-glass min-w-0 flex-1 rounded-full bg-black/40 px-5 py-3 text-sm normal-case tracking-normal text-cream placeholder:text-cream/50" />
                <button className="btn-outline neon-login shrink-0 bg-black/40" onClick={async () => { if (!ctext.trim()) return; const prof = await loadProfile(user.uid); const name = prof.name || user.displayName || "Someone"; const photo = prof.photo || user.photoURL || ""; const text = ctext.trim(); const lerr = await linkError(user.uid, "comment", text); if (lerr) { setCmsg(lerr); return; } setCmsg(""); const tempId = `temp-${Date.now()}`; setComments([...(comments ?? []), { id: tempId, postId: story.id, uid: user.uid, name, photo, text }]); setCtext(""); try { const cid = await addComment(story.id, user.uid, name, photo, text); setComments((prev) => (prev ?? []).map((c) => c.id === tempId ? { ...c, id: cid } : c)); } catch { setComments((prev) => (prev ?? []).filter((c) => c.id !== tempId)); setCtext(text); } }}>Post</button>
              </div>
              </>
            ) : <a href="/login" className="btn-outline mt-5 inline-block self-start bg-black/40">Login to comment</a>}
          </div>
        </div>
      )}
    </main>
  );
}
