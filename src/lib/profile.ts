import { doc, getDoc, setDoc, collection, getDocs, query, where, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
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
export async function saveProfile(uid: string, p: Profile) {
  if (!db) throw new Error("not connected");
  const firestore = db;
  // No username in this save: plain merge, nothing to claim.
  if (!("username" in p)) {
    await setDoc(doc(firestore, "profiles", uid), p, { merge: true });
    localStorage.setItem(`profile-${uid}`, JSON.stringify(p));
    return;
  }
  const username = cleanUsername(p.username || "");
  if (username && RESERVED_USERNAMES.includes(username)) throw new Error("username-reserved");
  const data = { ...p, username };
  // Claim/release the username and save the profile in one transaction,
  // so two people can never end up with the same username (item 2).
  await runTransaction(firestore, async (tx) => {
    const profileRef = doc(firestore, "profiles", uid);
    const profileSnap = await tx.get(profileRef);
    const oldUsername = cleanUsername((profileSnap.data() as Profile | undefined)?.username || "");
    if (username) {
      const claimRef = doc(firestore, "usernames", username);
      const claimSnap = await tx.get(claimRef);
      if (claimSnap.exists() && claimSnap.data().uid !== uid) throw new Error("username-taken");
      if (!claimSnap.exists()) tx.set(claimRef, { uid, createdAt: serverTimestamp() });
    }
    if (oldUsername && oldUsername !== username) {
      const oldRef = doc(firestore, "usernames", oldUsername);
      const oldSnap = await tx.get(oldRef);
      if (oldSnap.exists() && oldSnap.data().uid === uid) tx.delete(oldRef);
    }
    tx.set(profileRef, data, { merge: true });
  });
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
export function compressAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const size = 400, c = document.createElement("canvas"); c.width = size; c.height = size;
      const s = Math.min(img.width, img.height);
      c.getContext("2d")!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = reject; img.src = URL.createObjectURL(file);
  });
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
