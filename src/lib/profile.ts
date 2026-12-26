import { doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, where, serverTimestamp } from "firebase/firestore";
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
  // No username in this save: plain merge, nothing to claim.
  if (!("username" in p)) {
    await setDoc(doc(firestore, "profiles", uid), p, { merge: true });
    localStorage.setItem(`profile-${uid}`, JSON.stringify(p));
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
