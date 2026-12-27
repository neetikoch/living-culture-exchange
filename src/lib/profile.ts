import { doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, where, serverTimestamp } from "firebase/firestore";
import { db, auth } from "./firebase";
export type Profile = { name?: string; village?: string; district?: string; bio?: string; photo?: string; cover?: string; username?: string; joinedAt?: number };
export const RESERVED_USERNAMES = ["admin","administrator","support","help","official","moderator","mod","system","root","culture","livingcultureexchange","living_culture_exchange"];
export function cleanUsername(u: string): string {
  return (u || "").replace(/[^a-zA-Z0-9_]/g, "").toLowerCase().slice(0, 50);
}
export async function loadProfile(uid: string): Promise<Profile> {
  const local = typeof window !== "undefined" ? JSON.parse(localStorage.getItem(`profile-${uid}`) || "{}") : {};
  if (!db) return local;
  try {
    const snap = await getDoc(doc(db, "profiles", uid));
    if (!snap.exists()) return local;
    const cloud = Object.fromEntries(Object.entries(snap.data() as Profile).filter(([, v]) => v !== "" && v != null));
    return { ...local, ...cloud };
  } catch { return local; }
}
// Cloud-only profile for viewing other people: never merge this device's
// local copy (which could be stale or belong to a previous login).
export async function loadPublicProfile(uid: string): Promise<Profile> {
  if (!db) return {};
  try {
    const snap = await getDoc(doc(db, "profiles", uid));
    return snap.exists() ? (snap.data() as Profile) : {};
  } catch { return {}; }
}
export async function saveProfile(uid: string, p: Profile) {
  if (!db) throw new Error("not connected");
  const firestore = db;
  // No username in this save: plain merge. But rules validate the whole
  // resulting profile doc, including an existing username: a legacy
  // profile whose username predates claim docs (e.g. boss's
  // demo1_stories) has no usernames/{name} claim, so get() in the rule
  // errors and every update — even photo-only — is denied. Claim the
  // existing username first when it is still unclaimed and ours.
  if (!("username" in p)) {
    try {
      const existing = await getDoc(doc(firestore, "profiles", uid));
      const existingUsername = cleanUsername((existing.data() as Profile | undefined)?.username || "");
      if (existingUsername && !RESERVED_USERNAMES.includes(existingUsername)) {
        const claimRef = doc(firestore, "usernames", existingUsername);
        const claimSnap = await getDoc(claimRef);
        if (!claimSnap.exists()) {
          const legacy = await getDocs(query(collection(firestore, "profiles"), where("username", "==", existingUsername)));
          if (!legacy.docs.some((d) => d.id !== uid)) {
            await setDoc(claimRef, { uid, createdAt: serverTimestamp() });
          }
        }
      }
    } catch { /* fall through: the save below surfaces any real error */ }
    await setDoc(doc(firestore, "profiles", uid), p, { merge: true });
    try { const prev = JSON.parse(localStorage.getItem(`profile-${uid}`) || "{}"); localStorage.setItem(`profile-${uid}`, JSON.stringify({ ...prev, ...p })); } catch {}
    return;
  }
  const username = cleanUsername(p.username || "");
  if (username && RESERVED_USERNAMES.includes(username)) throw new Error("username-reserved");
  const data = { ...p, username };
  // Sequential claim -> profile -> release (item 2). The earlier
  // transaction + getAfter() version silently failed to persist, so:
  // 1) create the claim doc first (rules: update is denied, so a second
  //    creator racing us fails instead of overwriting), 2) save profile
  //    (rules check the claim already exists via get()), 3) release the
  //    old claim only after the profile save succeeds.
  const profileRef = doc(firestore, "profiles", uid);
  const profileSnap = await getDoc(profileRef);
  const oldUsername = cleanUsername((profileSnap.data() as Profile | undefined)?.username || "");
  let newClaimRef = null as ReturnType<typeof doc> | null;
  if (username) {
    const claimRef = doc(firestore, "usernames", username);
    const claimSnap = await getDoc(claimRef);
    if (claimSnap.exists()) {
      if (claimSnap.data().uid !== uid) throw new Error("username-taken");
    } else {
      // Legacy profile using this name without a claim doc yet.
      const legacy = await getDocs(query(collection(firestore, "profiles"), where("username", "==", username)));
      if (legacy.docs.some((d) => d.id !== uid)) throw new Error("username-taken");
      try {
        await setDoc(claimRef, { uid, createdAt: serverTimestamp() });
        newClaimRef = claimRef;
      } catch (e) {
        // Lost a race: someone claimed it between our read and write.
        const again = await getDoc(claimRef).catch(() => null);
        if (again?.exists() && again.data().uid !== uid) throw new Error("username-taken");
        throw e;
      }
    }
  }
  try {
    await setDoc(profileRef, data, { merge: true });
  } catch (e) {
    // Roll back the claim we just created so the name is not stranded.
    if (newClaimRef) await deleteDoc(newClaimRef).catch(() => {});
    throw e;
  }
  if (oldUsername && oldUsername !== username) {
    const oldRef = doc(firestore, "usernames", oldUsername);
    const oldSnap = await getDoc(oldRef).catch(() => null);
    if (oldSnap?.exists() && oldSnap.data().uid === uid) await deleteDoc(oldRef).catch(() => {});
  }
  localStorage.setItem(`profile-${uid}`, JSON.stringify(data));
}
export async function ensureProfile(uid: string, name?: string | null, photo?: string | null) {
  if (!db) return;
  try {
    const ref = doc(db, "profiles", uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, { name: name || "New Member", photo: photo || "", joinedAt: Date.now() }, { merge: true });
    }
  } catch {}
}
export async function loadAllProfiles(): Promise<Record<string, Profile>> {
  if (!db) return {};
  try {
    const snap = await getDocs(collection(db, "profiles"));
    const out: Record<string, Profile> = {};
    snap.docs.forEach((d) => { out[d.id] = d.data() as Profile; });
    return out;
  } catch { return {}; }
}
async function compressAvatarLocal(file: File): Promise<string> {
  // createImageBitmap decodes phone photos (and applies EXIF rotation)
  // more reliably than <img>; fall back to Image for older browsers.
  let bmp: ImageBitmap | null = null;
  let img: HTMLImageElement | null = null;
  let url = "";
  try {
    try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as any); }
    catch { bmp = await createImageBitmap(file).catch(() => null); }
    let w = 0, h = 0;
    if (bmp) { w = bmp.width; h = bmp.height; }
    else {
      url = URL.createObjectURL(file);
      img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => reject(new Error("unreadable-image"));
        i.src = url;
      });
      w = img.naturalWidth || img.width; h = img.naturalHeight || img.height;
    }
    if (!w || !h) throw new Error("unreadable-image");
    const size = 400, c = document.createElement("canvas"); c.width = size; c.height = size;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("unreadable-image");
    const s = Math.min(w, h);
    ctx.drawImage((bmp || img) as any, (w - s) / 2, (h - s) / 2, s, s, 0, 0, size, size);
    const out = c.toDataURL("image/jpeg", 0.8);
    if (!out.startsWith("data:image/jpeg") || out.length < 100) throw new Error("unreadable-image");
    return out;
  } finally {
    if (bmp) bmp.close();
    if (url) URL.revokeObjectURL(url);
  }
}

// All common photo formats work: JPG, PNG, WebP, GIF, AVIF, BMP, HEIC,
// HEIF. The browser decodes most itself; when it cannot (HEIC/HEIF on
// Android Chrome, some AVIF/BMP), the original goes to /api/avatar, which
// converts it server-side and returns the same 400x400 JPEG data URL.
export async function compressAvatar(file: File): Promise<string> {
  try {
    return await compressAvatarLocal(file);
  } catch {
    const form = new FormData();
    form.append("file", file, file.name || "photo");
    const idToken = auth?.currentUser ? await auth.currentUser.getIdToken() : "";
    const res = await fetch("/api/avatar", {
      method: "POST",
      body: form,
      headers: idToken ? { Authorization: `Bearer ${idToken}` } : {},
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.dataUrl) throw new Error(j.error || "unreadable-image");
    return j.dataUrl as string;
  }
}

export function compressCover(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = 1200, h = 400, c = document.createElement("canvas"); c.width = w; c.height = h;
      const scale = Math.max(w / img.width, h / img.height);
      const sw = w / scale, sh = h / scale;
      c.getContext("2d")!.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
      resolve(c.toDataURL("image/jpeg", 0.75));
    };
    img.onerror = reject; img.src = URL.createObjectURL(file);
  });
}

export async function usernameTaken(username: string, uid: string): Promise<boolean> {
  const clean = cleanUsername(username);
  if (!db || !clean) return false;
  if (RESERVED_USERNAMES.includes(clean)) return true;
  const claim = await getDoc(doc(db, "usernames", clean));
  if (claim.exists()) return claim.data().uid !== uid;
  // Legacy profiles from before claims existed.
  const snap = await getDocs(query(collection(db, "profiles"), where("username", "==", clean)));
  return snap.docs.some((d) => d.id !== uid);
}
