"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { sampleStories } from "@/lib/stories";
import { fetchPost, deletePost, reportPost, fetchLoves, toggleLove, fetchComments, addComment, deleteComment, ADMIN_UID, type Comment, fetchSaves, toggleSave, linkError } from "@/lib/posts";
import { loadProfile, loadPublicProfile } from "@/lib/profile";
import { watchUser } from "@/lib/firebase";
import PageVideo from "@/components/PageVideo";
export default function StoryClient({ id, initialStory, initialComments }: { id: string; initialStory?: any; initialComments?: Comment[] | null }) {
  const [story, setStory] = useState<any>(initialStory || sampleStories.find((s) => s.id === id) || null);
  const [loading, setLoading] = useState(!initialStory && !sampleStories.some((s) => s.id === id));
  const [user, setUser] = useState<any>(undefined);
  const [msg, setMsg] = useState(""); const [cmsg, setCmsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false); const [confirmComment, setConfirmComment] = useState<string | null>(null); const [commentPopup, setCommentPopup] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const [loves, setLoves] = useState<string[] | null>(null);
  const [comments, setComments] = useState<Comment[] | null>(initialComments ?? null); const [ctext, setCtext] = useState(""); const [savedIds, setSavedIds] = useState<string[]>([]); const [shared, setShared] = useState(false); const [menu, setMenu] = useState(false); const [expanded, setExpanded] = useState(false); const [authorPhoto, setAuthorPhoto] = useState(initialStory?.authorPhoto || ""); const [authorUsername, setAuthorUsername] = useState(""); const [saveMsg, setSaveMsg] = useState(""); const [cfocus, setCfocus] = useState(false); const [myPhoto, setMyPhoto] = useState(() => { try { const c = JSON.parse(localStorage.getItem("lce-user") || "null"); return c?.profilePhoto || c?.photoURL || ""; } catch { return ""; } }); const [myName, setMyName] = useState(() => { try { const c = JSON.parse(localStorage.getItem("lce-user") || "null"); return c?.profileName || c?.displayName || ""; } catch { return ""; } });
  useEffect(() => watchUser((u) => { setUser(u); if (u) { fetchSaves(u.uid).then(setSavedIds).catch(() => {}); loadProfile(u.uid).then((pr) => { setMyPhoto(pr.photo || u.photoURL || ""); setMyName(pr.name || u.displayName || ""); }).catch(() => { setMyPhoto(u.photoURL || ""); setMyName(u.displayName || ""); }); } }), []);
  useEffect(() => { if (story?.authorId) loadPublicProfile(story.authorId).then((pr) => { setAuthorPhoto(pr.photo || story.authorPhoto || ""); setAuthorUsername(pr.username || ""); }).catch(() => setAuthorPhoto(story.authorPhoto || "")); }, [story?.authorId]);
  useEffect(() => { fetchComments(id).then(setComments).catch(() => setComments([])); fetchLoves(id).then(setLoves).catch(() => setLoves([])); }, [id]);
  useEffect(() => {
    if (sampleStories.some((s) => s.id === id)) { setLoading(false); return; }
    fetchPost(id).then((p) => {
      if (p) setStory({ ...p, excerpt: p.body, image: p.image || "/posters/stories.jpg" });
      else setStory(null);
      setLoading(false);
    }).catch(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const timeAgo = (c: Comment) => { const t = c.createdAt?.seconds ? c.createdAt.seconds * 1000 : c.createdAt?.toMillis ? c.createdAt.toMillis() : 0; if (!t) return ""; const d = Math.max(0, Date.now() - t); const m = Math.floor(d / 60000), h = Math.floor(m / 60), dd = Math.floor(h / 24); return dd > 30 ? `${Math.floor(dd / 30)}mo ago` : dd > 0 ? `${dd}d ago` : h > 0 ? `${h}h ago` : m > 0 ? `${m}m ago` : "just now"; };
  const renderComment = (c: Comment) => (
    <div key={c.id} data-comment-card className={`liquid-glass relative flex shrink-0 gap-2.5 overflow-hidden bg-white/[0.04] p-2 backdrop-blur-md backdrop-saturate-150 transition-opacity duration-300 ${confirmComment === c.id ? "opacity-0" : "opacity-100"}`}>
      {confirmComment === c.id && createPortal(
        <div className="fixed inset-0 z-[70] bg-black/20" onClick={(e) => { e.stopPropagation(); setConfirmComment(null); }}>
          <div className="fixed z-[71] px-2" style={commentPopup ? { top: commentPopup.top, left: commentPopup.left, width: commentPopup.width, height: commentPopup.height } : { top: "40%", left: "50%", transform: "translateX(-50%)", width: 340 }} onClick={(e) => e.stopPropagation()}>
          <div className="liquid-glass flex h-full w-full items-center justify-between gap-2 overflow-hidden bg-white/[0.04] px-3 backdrop-blur-md backdrop-saturate-150">
            <p className="gold-text min-w-0 font-display text-base leading-tight">Delete this comment?</p>
            <div className="flex shrink-0 gap-2">
              <button className="min-h-0 rounded-full border border-lantern/70 bg-white/10 px-3 py-1 text-xs normal-case tracking-normal text-cream backdrop-blur-md" onClick={() => setConfirmComment(null)}>Cancel</button>
              <button className="min-h-0 rounded-full border border-glow/80 bg-glow/20 px-3 py-1 text-xs font-semibold normal-case tracking-normal text-glow shadow-[0_0_16px_rgba(52,217,165,0.45)] backdrop-blur-md" onClick={async () => { const cid = c.id; setConfirmComment(null); await deleteComment(cid); setComments((prev) => (prev ?? []).filter((x) => x.id !== cid)); }}>Delete</button>
            </div>
          </div>
          </div>
        </div>, document.body)}
      {c.photo ? <img src={c.photo} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" /> : <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-moss text-sm text-glow">{c.name?.[0] || "?"}</span>}
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2"><span className="text-[13px] font-semibold text-cream">{c.name}</span>{timeAgo(c) && <span className="text-xs text-cream/50">{timeAgo(c)}</span>}</p>
        <p className="mt-0.5 whitespace-pre-wrap text-sm leading-snug text-cream/90">{c.text}</p>
      </div>
      {user && (c.uid === user.uid || user.uid === ADMIN_UID) && <button className="shrink-0 text-xs text-cream/60 underline" onClick={(e) => { e.stopPropagation(); const card = (e.currentTarget as HTMLElement).closest("[data-comment-card]") as HTMLElement | null; const r = card?.getBoundingClientRect(); if (r) { const w = Math.min(r.width, window.innerWidth - 24); const left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12)); setCommentPopup({ top: r.top, left, width: w, height: r.height }); } setConfirmComment(c.id); }}>Delete</button>}
    </div>
  );
  const commentBoxRef = useRef<HTMLDivElement>(null);
  const commentListRef = useRef<HTMLDivElement>(null);
  // On expand, bring the whole comment box up under the header (it used to
  // grow downward off-screen) and land the inner list on the latest comments.
  useEffect(() => {
    if (!expanded) return;
    const box = commentBoxRef.current;
    if (!box) return;
    const raf = requestAnimationFrame(() => box.scrollIntoView({ behavior: "smooth", block: "start" }));
    const t = setTimeout(() => {
      const list = commentListRef.current;
      if (list) list.scrollTop = list.scrollHeight;
    }, 520);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [expanded]);
  const olderComments = (comments ?? []).slice(0, -3);
  const latestComments = (comments ?? []).slice(-3);
  return (
    <main className="relative min-h-screen px-6 pb-40 pt-28">
      <PageVideo name="stories" />
      {loading && <p className="text-center text-cream/80">Loading story...</p>}
      {!loading && !story && <p className="text-center text-cream/80">Story not found. <a className="text-glow underline" href="/stories">Back to Stories</a></p>}
      {story && (
        <article className="liquid-glass bg-black/45 backdrop-blur-[20px] backdrop-saturate-150 relative mx-auto max-w-3xl overflow-hidden">
          <img src={story.image} alt={story.title} className="h-72 w-full object-cover" />
          {story.authorId && (
                <div className="absolute right-4 top-4 z-20">
                  <button aria-label="More options" className="flex h-7 w-7 min-h-0 min-w-0 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/15 p-0 text-base leading-none text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.9)] shadow-[0_4px_16px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-2xl backdrop-saturate-150" onClick={() => { setMenu(!menu); setConfirmDelete(false); }}>⋮</button>
                  {menu && (
                    <div className="absolute right-0 top-full z-20 mt-1.5 flex w-fit min-w-0 flex-col items-end gap-1.5">
                      {user && story.authorId === user.uid && <a href={`/stories/${story.id}/edit`} className="block w-fit rounded-lg border border-white/60 bg-white/15 px-2.5 py-1 text-sm leading-tight normal-case tracking-normal text-cream shadow-[0_4px_16px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-2xl backdrop-saturate-150 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] hover:bg-white/25">Edit</a>}
                      {user && story.authorId === user.uid && (confirmDelete ? (
                        <div className="liquid-glass flex w-64 max-w-[80vw] flex-col items-center gap-2 bg-white/[0.04] px-3 py-2.5 text-center backdrop-blur-md backdrop-saturate-150">
                          <p className="gold-text font-display text-base leading-tight">Delete this story?</p>
                          <div className="flex gap-2">
                            <button className="min-h-0 rounded-full border border-lantern/70 bg-white/10 px-3 py-1 text-xs normal-case tracking-normal text-cream backdrop-blur-md" onClick={() => setConfirmDelete(false)}>Cancel</button>
                            <button className="min-h-0 rounded-full border border-glow/80 bg-glow/20 px-3 py-1 text-xs font-semibold normal-case tracking-normal text-glow shadow-[0_0_16px_rgba(52,217,165,0.45)] backdrop-blur-md" onClick={async () => { await deletePost(story.id); location.href = "/profile"; }}>Delete</button>
                          </div>
                        </div>
                      ) : <button className="block min-h-0 w-fit rounded-lg border border-white/60 bg-white/15 px-2.5 py-1 text-sm leading-tight normal-case tracking-normal text-cream shadow-[0_4px_16px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-2xl backdrop-saturate-150 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] hover:bg-white/25" onClick={() => setConfirmDelete(true)}>Delete</button>)}
                      <button className="block min-h-0 w-fit rounded-lg border border-white/60 bg-white/15 px-2.5 py-1 text-sm leading-tight normal-case tracking-normal text-cream shadow-[0_4px_16px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-2xl backdrop-saturate-150 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] hover:bg-white/25" onClick={async () => { setMenu(false); if (!user) { location.href = "/login"; return; } const isSaved = savedIds.includes(story.id); setSavedIds(isSaved ? savedIds.filter((x) => x !== story.id) : [...savedIds, story.id]); try { await toggleSave(story.id, user.uid, isSaved); setSaveMsg(isSaved ? "Removed from saved stories" : "Saved to your stories"); setTimeout(() => setSaveMsg(""), 3000); } catch { setSavedIds(savedIds); setSaveMsg("Could not save. Try again."); setTimeout(() => setSaveMsg(""), 3000); } }}>{savedIds.includes(story.id) ? "Saved" : "Save"}</button>
                    </div>
                  )}
                </div>
              )}
          <div className="p-6 md:p-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{story.category}{[story.village, story.district].filter(Boolean).length ? ` · ${[story.village, story.district].filter(Boolean).join(", ")}` : ""}</p>
            <h1 className="gold-text neon-heading mt-3 font-display text-4xl leading-tight md:text-5xl">{story.title}</h1>
            {story.authorId ? <a href={`/people/${story.authorId}`} className="mt-4 flex items-center gap-3 text-sm text-lantern">{authorPhoto ? <img src={authorPhoto} alt={story.author} className="h-8 w-8 rounded-full object-cover ring-2 ring-lantern/70" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 font-display text-sm ring-2 ring-lantern/70">{story.author?.[0] || "?"}</span>}<span>by {story.author}</span></a> : <p className="mt-3 text-sm text-lantern">by {story.author}</p>}
            <div className="mt-6 text-lg leading-relaxed text-cream/85">{(() => { const extra: string[] = (story.images?.length ? story.images.slice(1) : []); let parts = String(story.excerpt || "").split(/\n\s*\n/).filter((x: string) => x.trim()); if (parts.length <= extra.length) parts = String(story.excerpt || "").split(/\n/).filter((x: string) => x.trim()); if (parts.length <= extra.length) parts = String(story.excerpt || "").match(/[^.!?।]+[.!?।]?\s*/g)?.filter((x: string) => x.trim()) || parts; const out: any[] = []; parts.forEach((part: string, i: number) => { out.push(<p key={`t${i}`} className="whitespace-pre-wrap">{part}</p>); const at = Math.round(((i + 1) * extra.length) / Math.max(parts.length, 1)); const before = Math.round((i * extra.length) / Math.max(parts.length, 1)); for (let k = before; k < at; k++) out.push(<img key={`p${k}`} src={extra[k]} alt={story.title} className="my-6 block h-auto max-h-[70vh] w-full rounded-3xl object-contain" />); }); if (!parts.length) extra.forEach((src: string, k: number) => out.push(<img key={`p${k}`} src={src} alt={story.title} className="my-6 block h-auto max-h-[70vh] w-full rounded-3xl object-contain" />)); return out; })()}</div>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="/stories" className="btn-outline neon-login inline-block">Back to Stories</a>
              {story.authorId && <button className="btn-outline" onClick={async () => { if (!user) { location.href = "/login"; return; } const cur = loves ?? []; const loved = cur.includes(user.uid); setLoves(loved ? cur.filter((x) => x !== user.uid) : [...cur, user.uid]); try { await toggleLove(story.id, user.uid, loved); } catch { setLoves(cur); } }}>{user && (loves ?? []).includes(user.uid) ? "❤️" : "🤍"} Love{` · ${loves ? loves.length : (story.loveCount ?? 0)}`}</button>}
                            {story.authorId && <button className="btn-outline" onClick={async () => { const url = location.href; if (navigator.share) { try { await navigator.share({ title: story.title, url }); } catch {} } else { await navigator.clipboard?.writeText(url); setShared(true); setTimeout(() => setShared(false), 3000); } }}>{shared ? "Link Copied" : "Share"}</button>}
                            {user && story.authorId && story.authorId !== user.uid && (
                <button className="btn-outline" onClick={async () => { await reportPost(story.id, user.uid); setMsg("Reported. Thank you."); }}>Report</button>
              )}
            </div>
            {msg && <p className="mt-4 text-sm text-glow">{msg}</p>}
            {saveMsg && <p role="status" className="fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full border border-lantern/70 bg-black/50 px-5 py-3 text-sm text-cream shadow-[0_0_40px_rgba(212,175,95,0.45)] backdrop-blur-md">{saveMsg}</p>}
          </div>
        </article>
      )}
      {story && story.authorId && (
              <div ref={commentBoxRef} data-no-nav-toggle className={`liquid-glass relative mx-auto mt-8 max-w-3xl scroll-mt-24 p-4 transition-all sm:p-6 duration-500 ease-out md:p-10 ${expanded ? "" : "cursor-pointer"}`} style={{ transform: "none" }} onClick={() => { if (!expanded) setExpanded(true); }}>
                <div className="flex items-center justify-between">
                  <h2 className="gold-text font-display text-3xl">Comments{comments ? ` · ${comments.length}` : ""}</h2>
                  {expanded && <button aria-label="Close comments" className="btn-outline px-4" onClick={(e) => { e.stopPropagation(); setExpanded(false); }}>✕</button>}
                </div>
                <div ref={commentListRef} data-lenis-prevent className={`mt-4 flex touch-pan-y flex-col gap-3 overscroll-auto pr-1 transition-[max-height] duration-500 ease-out [-webkit-overflow-scrolling:touch] ${expanded ? "max-h-[65dvh] overflow-y-auto md:max-h-[70dvh]" : "max-h-none overflow-visible"}`}>
                  {comments === null && [0,1,2].map((i) => (<div key={i} className="liquid-glass flex animate-pulse gap-3 bg-black/30 p-4"><div className="h-11 w-11 shrink-0 rounded-full bg-white/15" /><div className="flex-1 space-y-2"><div className="h-3 w-24 rounded bg-white/20" /><div className="h-3 w-3/4 rounded bg-white/10" /></div></div>))}
                  {olderComments.length > 0 && (
                    <div aria-hidden={!expanded} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${expanded ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"}`}>
                      <div className="flex min-h-0 flex-col gap-3 overflow-hidden">
                        {olderComments.map(renderComment)}
                        <div aria-hidden className="h-0 shrink-0" />
                      </div>
                    </div>
                  )}
                  {latestComments.map(renderComment)}
                  {comments !== null && comments.length === 0 && <p className="text-sm text-cream/60">No comments yet. Be the first.</p>}
                  {(comments ?? []).length > 3 && <button className="text-center text-sm text-glow" onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}>{expanded ? "Show less" : `Show more · View all ${(comments ?? []).length} comments`}</button>}
                </div>
                {user === undefined ? <div className="mt-6 h-14 animate-pulse rounded-3xl bg-white/10" /> : user ? (
                  <div className="mt-6 flex scroll-mb-36 gap-3 rounded-3xl border border-white/40 bg-black/45 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-xl backdrop-saturate-150" onClick={(e) => e.stopPropagation()}>
                    {myPhoto ? <img src={myPhoto} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" /> : <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-moss text-sm text-glow">{myName?.[0] || user.displayName?.[0] || "?"}</span>}
                    <div className="min-w-0 flex-1">
                      <textarea rows={1} value={ctext} onFocus={() => { setCfocus(true); if (!expanded) setExpanded(true); }} onBlur={() => setCfocus(false)} onChange={(e) => setCtext(e.target.value)} placeholder="Add a comment..." className="w-full resize-none border-0 border-b border-white/30 bg-transparent px-0 py-1.5 text-sm normal-case tracking-normal text-cream outline-none transition-colors placeholder:text-cream/50 focus:border-glow" />
                      {cmsg && <p className="mt-2 text-sm text-glow">{cmsg}</p>}
                      {(cfocus || ctext) && (
                        <div className="mt-2 flex items-center justify-end gap-2">
                          <button className="rounded-full px-4 py-2 text-sm font-medium text-cream transition hover:bg-white/10" onMouseDown={(e) => e.preventDefault()} onClick={() => { setCtext(""); setCmsg(""); setCfocus(false); (document.activeElement as HTMLElement)?.blur(); }}>Cancel</button>
                          <button disabled={!ctext.trim()} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${ctext.trim() ? "bg-glow text-black hover:brightness-110" : "cursor-not-allowed bg-white/10 text-cream/40"}`} onMouseDown={(e) => e.preventDefault()} onClick={async () => { if (!ctext.trim()) return; const prof = await loadProfile(user.uid); const name = prof.name || user.displayName || "Someone"; const photo = prof.photo || user.photoURL || ""; const text = ctext.trim(); const lerr = await linkError(user.uid, "comment", text); if (lerr) { setCmsg(lerr); return; } setCmsg(""); const tempId = `temp-${Date.now()}`; setComments([...(comments ?? []), { id: tempId, postId: story.id, uid: user.uid, name, photo, text }]); setCtext(""); setExpanded(true); requestAnimationFrame(() => { const l = commentListRef.current; if (l) l.scrollTo({ top: l.scrollHeight, behavior: "smooth" }); }); setTimeout(() => { const l = commentListRef.current; if (l) l.scrollTo({ top: l.scrollHeight, behavior: "smooth" }); }, 350); try { const cid = await addComment(story.id, user.uid, name, photo, text); setComments((prev) => (prev ?? []).map((c) => c.id === tempId ? { ...c, id: cid } : c)); } catch { setComments((prev) => (prev ?? []).filter((c) => c.id !== tempId)); setCtext(text); } }}>Comment</button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : <a href="/login" onClick={(e) => e.stopPropagation()} className="btn-outline mt-6 block w-fit bg-black/45 backdrop-blur-xl">Login to comment</a>}
              </div>
      )}

    </main>
  );
}
