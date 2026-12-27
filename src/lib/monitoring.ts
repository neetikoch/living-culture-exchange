import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

// Lean error/speed monitoring (update list item 10). Issues land in the
// siteErrors collection; only the admin can read them (see firestore.rules).
// Throttled hard so a broken page can never spam Firestore: at most 5
// reports per browser session, each distinct message only once.
const MAX_PER_SESSION = 5;
let sent = 0;
const seen = new Set<string>();

export function logSiteIssue(type: "error" | "slow", rawMessage: string, force = false) {
  try {
    if (!db || sent >= MAX_PER_SESSION) return;
    const message = String(rawMessage || "Unknown error").slice(0, 500);
    if (!message || (!force && /ResizeObserver loop|permission-denied|Missing or insufficient permissions/i.test(message))) return;
    const key = `${type}:${message}`;
    if (seen.has(key)) return;
    seen.add(key);
    sent += 1;
    addDoc(collection(db, "siteErrors"), {
      type,
      message,
      page: (location.pathname + location.search).slice(0, 200),
      ua: navigator.userAgent.slice(0, 200),
      uid: auth?.currentUser?.uid ?? null,
      createdAt: serverTimestamp(),
    }).catch(() => {});
  } catch {}
}
