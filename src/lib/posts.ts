import { collection, addDoc, getDocs, getDoc, doc as fsDoc, query, orderBy, limit, startAfter, serverTimestamp, onSnapshot } from "firebase/firestore";
import { auth, db } from "./firebase";
export type Post = { id: string; title: string; village: string; district: string; category: string; body: string; image: string; images?: string[]; author: string; authorId: string; authorPhoto: string; hidden?: boolean; deleted?: boolean; deletedAt?: number };
export async function publishPost(p: Omit<Post, "id">, requestId?: string) {
  if (!db) throw new Error("not connected");
  const linkErr = await linkError(p.authorId, "story", `${p.title} ${p.body}`);
  if (linkErr) throw new Error(linkErr);
  if (await isBlocked(p.authorId)) throw new Error("blocked");
  // Idempotency: one publish tap = one story. The write page makes one
  // request id per story; a double tap or a retry writes the same document
  // again instead of creating a duplicate post.
  const id = requestId || `${p.authorId}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const existing = await getDoc(fsDoc(db, "posts", id));
  if (existing.exists()) return id;
  if (!(await checkPostLimit(p.authorId))) throw new Error("limit");
  await setDoc(fsDoc(db, "posts", id), { ...p, createdAt: serverTimestamp() });
  return id;
}
export async function fetchPosts(): Promise<Post[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(100)));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })).filter((x: any) => !x.hidden && !x.deleted);
}
// Pagination for the story feed: fetch one page at a time instead of every
// story at once. Pass the last doc of the previous page as the cursor.
export async function fetchPostsPage(after?: any, pageSize = 12): Promise<{ posts: Post[]; cursor: any; hasMore: boolean }> {
  if (!db) return { posts: [], cursor: null, hasMore: false };
  const q = after
    ? query(collection(db, "posts"), orderBy("createdAt", "desc"), startAfter(after), limit(pageSize))
    : query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(pageSize));
  const snap = await getDocs(q);
  const posts = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })).filter((x: any) => !x.hidden && !x.deleted);
  return { posts, cursor: snap.docs[snap.docs.length - 1] || null, hasMore: snap.docs.length === pageSize };
}
export async function fetchPost(id: string): Promise<Post | null> {
  if (!db) return null;
  const snap = await getDoc(fsDoc(db, "posts", id));
  if (!snap.exists()) return null;
  const p: any = { id: snap.id, ...snap.data() };
  return p.hidden ? null : p;
}
export function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / img.width);
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      const webp = c.toDataURL("image/webp", 0.72); resolve(webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
export async function updatePost(id: string, data: any) {
  if (!db) throw new Error("x");
  // Story edits follow the same link caps; admin flag updates (hide/delete)
  // carry no title/body and skip the check.
  if (data.title !== undefined || data.body !== undefined) {
    const uid = auth?.currentUser?.uid || "";
    const linkErr = await linkError(uid, "story", `${data.title || ""} ${data.body || ""}`);
    if (linkErr) throw new Error(linkErr);
  }
  await updateDoc(doc(db, "posts", id), data);
}
export async function deletePost(id: string) { if (!db) throw new Error("x"); await deleteDoc(doc(db, "posts", id)); }
export async function reportPost(postId: string, reporterId: string) {
  if (!db) throw new Error("x");
  await addDoc(collection(db, "reports"), { postId, reporterId, createdAt: serverTimestamp() });
}

export const ADMIN_UID = "p6t70KYMMcbJMZEbjTioEqHP0Aq1";
export async function fetchAllPosts(): Promise<Post[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "posts"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}
export async function fetchReports(): Promise<any[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "reports"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}
// Live reports for the admin badge/toast (item 4). Rules only let the
// admin read reports, so callers must only subscribe for the admin.
export function watchReports(cb: (reports: any[]) => void): () => void {
  if (!db) return () => {};
  return onSnapshot(
    query(collection(db, "reports"), orderBy("createdAt", "desc")),
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))),
    () => {}
  );
}
export async function dismissReport(id: string) { if (!db) throw new Error("x"); await deleteDoc(doc(db, "reports", id)); }
// Site errors/slow loads (item 10). Rules only let the admin read them.
export function watchSiteErrors(cb: (items: any[]) => void): () => void {
  if (!db) return () => {};
  return onSnapshot(
    query(collection(db, "siteErrors"), orderBy("createdAt", "desc"), limit(20)),
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))),
    () => {}
  );
}
export async function deleteSiteError(id: string) { if (!db) throw new Error("x"); await deleteDoc(doc(db, "siteErrors", id)); }
export async function clearSiteErrors(items: any[]) {
  if (!db) throw new Error("x");
  await Promise.all(items.map((x) => deleteDoc(doc(db!, "siteErrors", x.id)).catch(() => {})));
}
import { setDoc, where } from "firebase/firestore";
export async function fetchLoves(postId: string): Promise<string[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "loves"), where("postId", "==", postId)));
  return snap.docs.map((d) => (d.data() as any).uid as string);
}
export async function toggleLove(postId: string, uid: string, loved: boolean) {
  if (!db) throw new Error("x");
  const ref = doc(db, "loves", `${postId}_${uid}`);
  if (loved) await deleteDoc(ref);
  else {
    await setDoc(ref, { postId, uid, createdAt: serverTimestamp() });
    notifyPostAuthor(postId, uid, "love");
  }
}
export type Comment = { id: string; postId: string; uid: string; name: string; photo: string; text: string; createdAt?: any };
export async function fetchComments(postId: string): Promise<Comment[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "comments"), where("postId", "==", postId)));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })).sort((a: any, b: any) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
}
export async function addComment(postId: string, uid: string, name: string, photo: string, text: string) {
  if (!db) throw new Error("x");
  const linkErr = await linkError(uid, "comment", text);
  if (linkErr) throw new Error(linkErr);
  if (await isBlocked(uid)) throw new Error("blocked");
  if (!(await checkCommentLimit(uid))) throw new Error("limit");
  const ref = await addDoc(collection(db, "comments"), { postId, uid, name, photo, text, createdAt: serverTimestamp() });
  notifyPostAuthor(postId, uid, "comment", name, text.slice(0, 200));
  return ref.id;
}
export async function deleteComment(id: string) { if (!db) throw new Error("x"); await deleteDoc(doc(db, "comments", id)); }
export async function fetchSaves(uid: string): Promise<string[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "saves"), where("uid", "==", uid)));
  return snap.docs.map((d) => (d.data() as any).postId as string);
}
export async function toggleSave(postId: string, uid: string, saved: boolean) {
  if (!db) throw new Error("x");
  const ref = doc(db, "saves", `${postId}_${uid}`);
  if (saved) await deleteDoc(ref); else await setDoc(ref, { postId, uid, createdAt: serverTimestamp() });
}
export async function fetchFollows(): Promise<{follower:string;following:string}[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, "follows"));
  return snap.docs.map((d) => d.data() as any);
}
export async function toggleFollow(follower: string, following: string, on: boolean) {
  if (!db) throw new Error("x");
  const ref = doc(db, "follows", `${follower}_${following}`);
  if (on) await deleteDoc(ref);
  else {
    await setDoc(ref, { follower, following, createdAt: serverTimestamp() });
    displayNameOf(follower).then((name) => notify({ toUid: following, fromUid: follower, fromName: name, type: "follow" }));
  }
}

// ---- Notifications (update item 7) -----------------------------------
// In-app only (no email/push, no backend). Creating a notification is
// fire-and-forget: it must never break the love/comment/follow itself,
// and it silently does nothing until the notifications rules are live.
export type AppNotification = {
  id: string; toUid: string; fromUid: string; fromName: string;
  type: "love" | "comment" | "follow" | "event";
  postId?: string; postTitle?: string; text?: string;
  read: boolean; createdAt?: any;
};
async function displayNameOf(uid: string): Promise<string> {
  try {
    if (db) {
      const snap = await getDoc(doc(db, "profiles", uid));
      const name = (snap.data() as any)?.name;
      if (name) return String(name).slice(0, 100);
    }
  } catch {}
  if (auth?.currentUser?.uid === uid && auth.currentUser.displayName)
    return auth.currentUser.displayName.slice(0, 100);
  return "Someone";
}
export function notify(n: Omit<AppNotification, "id" | "read" | "createdAt">) {
  if (!db || !n.toUid || n.toUid === n.fromUid) return;
  const data: any = {
    toUid: n.toUid, fromUid: n.fromUid,
    fromName: (n.fromName || "Someone").slice(0, 100),
    type: n.type, read: false, createdAt: serverTimestamp(),
  };
  if (n.postId) data.postId = n.postId.slice(0, 200);
  if (n.postTitle) data.postTitle = n.postTitle.slice(0, 200);
  if (n.text) data.text = n.text.slice(0, 200);
  if (n.type === "comment") addDoc(collection(db, "notifications"), data).catch(() => {});
  else setDoc(doc(db, "notifications", `${n.type}_${n.fromUid}_${n.toUid}_${n.postId || ""}`.slice(0, 200)), data).catch(() => {});
}
function notifyPostAuthor(postId: string, fromUid: string, type: "love" | "comment", fromName?: string, text?: string) {
  if (!db) return;
  (async () => {
    const snap = await getDoc(doc(db!, "posts", postId));
    if (!snap.exists()) return;
    const post: any = snap.data();
    if (!post.authorId || post.authorId === fromUid) return;
    notify({
      toUid: post.authorId, fromUid,
      fromName: fromName || (await displayNameOf(fromUid)),
      type, postId, postTitle: post.title || "", text,
    });
  })().catch(() => {});
}
// Live notifications for one user, newest first (max 50 shown). Sorted
// client-side so no composite index is needed for where+orderBy.
export function watchNotifications(uid: string, cb: (items: AppNotification[]) => void): () => void {
  if (!db || !uid) return () => {};
  return onSnapshot(
    query(collection(db, "notifications"), where("toUid", "==", uid)),
    (snap) => { if (snap.metadata.fromCache && snap.empty) return; cb(
      snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as any) }) as AppNotification)
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
        .filter((n, i, arr) => !arr.slice(0, i).some((m) =>
          m.type === n.type && m.fromUid === n.fromUid && (m.postId || "") === (n.postId || "") &&
          (m.text || "") === (n.text || "") &&
          (n.type !== "comment" || Math.abs((m.createdAt?.seconds || 0) - (n.createdAt?.seconds || 0)) < 60)))
        .slice(0, 50)
    ); },
    () => cb([])
  );
}
export async function markNotificationRead(id: string) {
  if (!db) return;
  try { await updateDoc(doc(db, "notifications", id), { read: true }); } catch {}
}
export async function markAllNotificationsRead(ids: string[]) {
  await Promise.all(ids.map((id) => markNotificationRead(id)));
}
export async function fetchPostsByAuthor(authorId: string): Promise<Post[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "posts"), where("authorId", "==", authorId)));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))
    .filter((x: any) => !x.hidden && !x.deleted)
    .sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}
export async function fetchBlocked(): Promise<string[]> {
  if (!db) return [];
  const snap = await getDocs(collection(db, "blocked"));
  return snap.docs.map((d) => d.id);
}
export async function isBlocked(uid: string): Promise<boolean> {
  if (!db) return false;
  const snap = await getDoc(doc(db, "blocked", uid));
  return snap.exists();
}
export async function setBlocked(uid: string, block: boolean) {
  if (!db) throw new Error("x");
  const ref = doc(db, "blocked", uid);
  if (block) await setDoc(ref, { uid, createdAt: serverTimestamp() }); else await deleteDoc(ref);
}

// Spam link protection (update item 3): stories max 3 links, comments max 1;
// accounts younger than 1 day: story max 1 link, comments no links.
// Link shorteners are blocked for everyone (admin exempt). The same
// shortener block is enforced in Firestore rules; counts are client-side
// because rules cannot count link occurrences.
const LINK_RE = /(?:https?:\/\/|www\.)[^\s<>"']+|\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|co|me|info|xyz|top|site|online|shop|app|dev|bd|in|uk|us|ly|gl|gy)(?:\/[^\s<>"']*)?/gi;
const SHORTENER_RE = /\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|cutt\.ly|rb\.gy)\b/i;
export function countLinks(text: string): number {
  return (text.match(LINK_RE) || []).length;
}
async function isNewAccount(uid: string): Promise<boolean> {
  let joined = 0;
  try {
    if (db) {
      const snap = await getDoc(doc(db, "profiles", uid));
      joined = Number((snap.data() as any)?.joinedAt) || 0;
    }
  } catch {}
  if (!joined && auth?.currentUser?.uid === uid) {
    joined = Date.parse(auth.currentUser.metadata.creationTime || "") || 0;
  }
  // Unknown join date: treat as new (stricter) until profile exists.
  return !joined || Date.now() - joined < 86400000;
}
export async function linkError(uid: string, kind: "story" | "comment", text: string): Promise<string | null> {
  if (!uid || uid === ADMIN_UID) return null;
  if (SHORTENER_RE.test(text)) return "Shortened links are not allowed. Please use the full link.";
  const links = countLinks(text);
  if (links === 0) return null;
  const fresh = await isNewAccount(uid);
  if (kind === "comment") {
    if (fresh) return "New accounts cannot post links yet. Please remove the link.";
    if (links > 1) return "Too many links. Please remove some links and try again.";
  } else {
    if (fresh && links > 1) return "New accounts can add only one link. Please remove some links.";
    if (links > 3) return "Too many links. Please remove some links and try again.";
  }
  return null;
}
// Spam limits: max 5 stories per day, max 30 comments per hour
export async function checkPostLimit(uid: string): Promise<boolean> {
  if (!db) return true;
  const snap = await getDocs(query(collection(db, "posts"), where("authorId", "==", uid)));
  const dayAgo = Date.now() - 86400000;
  return snap.docs.filter((d) => ((d.data() as any).createdAt?.seconds || 0) * 1000 > dayAgo).length < 5;
}
export async function checkCommentLimit(uid: string): Promise<boolean> {
  if (!db) return true;
  const snap = await getDocs(query(collection(db, "comments"), where("uid", "==", uid)));
  const hourAgo = Date.now() - 3600000;
  return snap.docs.filter((d) => ((d.data() as any).createdAt?.seconds || 0) * 1000 > hourAgo).length < 30;
}
// Upload compressed photo to Vercel Blob; fall back to data URL if storage unavailable
export async function uploadPhoto(file: File): Promise<string> {
  const dataUrl = await compressPhoto(file);
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const form = new FormData();
    form.append("file", blob, blob.type === "image/webp" ? "photo.webp" : "photo.jpg");
    const idToken = auth?.currentUser ? await auth.currentUser.getIdToken() : "";
    const res = await fetch("/api/upload", { method: "POST", body: form, headers: idToken ? { Authorization: `Bearer ${idToken}` } : {} });
    if (!res.ok) return dataUrl;
    const j = await res.json();
    return j.url || dataUrl;
  } catch { return dataUrl; }
}
