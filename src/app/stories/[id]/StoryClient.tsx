"use client";
import { useEffect, useState } from "react";
import { sampleStories } from "@/lib/stories";
import { fetchPosts, deletePost, reportPost, fetchLoves, toggleLove } from "@/lib/posts";
import { watchUser } from "@/lib/firebase";
import PageVideo from "@/components/PageVideo";
export default function StoryClient({ id }: { id: string }) {
  const [story, setStory] = useState<any>(sampleStories.find((s) => s.id === id) || null);
  const [loading, setLoading] = useState(!story);
  const [user, setUser] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loves, setLoves] = useState<string[]>([]);
  useEffect(() => watchUser(setUser), []);
  useEffect(() => { fetchLoves(id).then(setLoves).catch(() => {}); }, [id]);
  useEffect(() => {
    if (story) return;
    fetchPosts().then((posts) => {
      const p = posts.find((x) => x.id === id);
      if (p) setStory({ ...p, excerpt: p.body, image: p.image || "/posters/stories.jpg" });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);
  return (
    <main className="relative min-h-screen px-6 pb-28 pt-28">
      <PageVideo name="stories" />
      {loading && <p className="text-center text-cream/80">Loading story...</p>}
      {!loading && !story && <p className="text-center text-cream/80">Story not found. <a className="text-glow underline" href="/stories">Back to Stories</a></p>}
      {story && (
        <article className="liquid-glass relative mx-auto max-w-3xl overflow-hidden">
          <img src={story.image} alt={story.title} className="h-72 w-full object-cover" />
          <div className="p-6 md:p-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{story.category} · {story.village}, {story.district}</p>
            <h1 className="gold-text neon-heading mt-3 font-display text-4xl leading-tight md:text-5xl">{story.title}</h1>
            {story.authorId ? <a href={`/people/${story.authorId}`} className="mt-3 block text-sm text-lantern">by {story.author}</a> : <p className="mt-3 text-sm text-lantern">by {story.author}</p>}
            <p className="mt-6 whitespace-pre-wrap text-lg leading-relaxed text-cream/85">{story.excerpt}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="/stories" className="btn-outline neon-login inline-block">Back to Stories</a>
              {story.authorId && <button className="btn-outline" onClick={async () => { if (!user) { location.href = "/login"; return; } const loved = loves.includes(user.uid); setLoves(loved ? loves.filter((x) => x !== user.uid) : [...loves, user.uid]); try { await toggleLove(story.id, user.uid, loved); } catch { setLoves(loves); } }}>{user && loves.includes(user.uid) ? "❤️" : "🤍"} Love · {loves.length}</button>}
              {user && story.authorId === user.uid && <>
                <a href={`/stories/${story.id}/edit`} className="btn-outline inline-block">Edit</a>
                <button className="btn-outline" onClick={() => setConfirmDelete(true)}>Delete</button>
              </>}
              {user && story.authorId && story.authorId !== user.uid && (
                <button className="btn-outline" onClick={async () => { await reportPost(story.id, user.uid); setMsg("Reported. Thank you."); }}>Report</button>
              )}
            </div>
            {msg && <p className="mt-4 text-sm text-glow">{msg}</p>}
            {confirmDelete && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/25 px-6">
                <div className="w-full max-w-sm rounded-3xl border border-white/60 bg-white/[0.04] p-6 text-center shadow-[0_0_40px_rgba(52,217,165,0.35),inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-sm">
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
    </main>
  );
}
