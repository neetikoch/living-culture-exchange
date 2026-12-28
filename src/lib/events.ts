import { collection, getDocs, getDoc, doc, setDoc, updateDoc, deleteDoc, query, where, limit, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { isBlocked, linkError } from "./posts";

export type VillageEvent = {
  id: string; title: string; image: string; date: string; endDate?: string; // YYYY-MM-DD
  startTime: string; endTime: string; // HH:MM
  place: string; upazila?: string; village: string; district: string; country?: string; organizer: string;
  freeEntry: boolean; entryText: string; description: string;
  author: string; authorId: string; authorPhoto: string; createdAt?: any;
};
export type EventInput = Omit<VillageEvent, "id" | "createdAt">;

// Today in Bangladesh (Asia/Dhaka) as YYYY-MM-DD, whatever the viewer's zone.
export function dhakaToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
export function eventStatus(date: string, endTime?: string, endDate?: string): "Upcoming" | "Event Day" | "Event Ended" {
  const today = dhakaToday();
  const last = endDate && endDate > date ? endDate : date;
  if (date > today) return "Upcoming";
  if (last < today) return "Event Ended";
  if (last === today && endTime && Date.now() > new Date(`${last}T${endTime}:00+06:00`).getTime()) return "Event Ended";
  return "Event Day";
}
export function prettyEventDate(date: string) {
  const d = new Date(`${date}T00:00:00`);
  return isNaN(d.getTime()) ? date : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
}
export function prettyEventTime(t: string) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}
export function eventStatusClass(status: string) {
  return status === "Event Day" ? "border-glow/80 bg-glow/20 text-glow"
    : status === "Event Ended" ? "border-white/30 bg-black/30 text-cream/60"
    : "border-lantern/70 bg-black/30 text-lantern";
}
export async function fetchEvents(): Promise<VillageEvent[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "events"), limit(100)));
  const all = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as VillageEvent[];
  const live = all.filter((e) => eventStatus(e.date, e.endTime, e.endDate) !== "Event Ended")
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  const ended = all.filter((e) => eventStatus(e.date, e.endTime, e.endDate) === "Event Ended")
    .sort((a, b) => (b.date + b.startTime).localeCompare(a.date + a.startTime));
  return [...live, ...ended];
}
export async function fetchEvent(id: string): Promise<VillageEvent | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, "events", id));
  return snap.exists() ? ({ id: snap.id, ...(snap.data() as any) } as VillageEvent) : null;
}
// Spam limit like stories: max 5 events per day per user.
async function checkEventLimit(uid: string): Promise<boolean> {
  if (!db) return true;
  const snap = await getDocs(query(collection(db, "events"), where("authorId", "==", uid)));
  const dayAgo = Date.now() - 86400000;
  return snap.docs.filter((d) => ((d.data() as any).createdAt?.seconds || 0) * 1000 > dayAgo).length < 5;
}
export async function createEvent(e: EventInput, requestId?: string): Promise<string> {
  if (!db) throw new Error("not connected");
  const linkErr = await linkError(e.authorId, "story", `${e.title} ${e.description}`);
  if (linkErr) throw new Error(linkErr);
  if (await isBlocked(e.authorId)) throw new Error("blocked");
  if (!(await checkEventLimit(e.authorId))) throw new Error("limit");
  const id = requestId || `${e.authorId}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await setDoc(doc(db, "events", id), { ...e, createdAt: serverTimestamp() });
  return id;
}
export async function updateEvent(id: string, e: EventInput) {
  if (!db) throw new Error("not connected");
  const linkErr = await linkError(e.authorId, "story", `${e.title} ${e.description}`);
  if (linkErr) throw new Error(linkErr);
  if (await isBlocked(e.authorId)) throw new Error("blocked");
  const { author, authorId, authorPhoto, ...editable } = e;
  await updateDoc(doc(db, "events", id), editable);
}
export async function deleteEvent(id: string) {
  if (!db) throw new Error("not connected");
  await deleteDoc(doc(db, "events", id));
}

// Step 4 (boss, 2026-12-28): Interested toggle, like story Love.
// eventInterests/{eventId_uid} -> {eventId, uid, createdAt}
export async function fetchEventInterests(eventId: string): Promise<string[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, "eventInterests"), where("eventId", "==", eventId)));
  return snap.docs.map((d) => (d.data() as any).uid as string);
}
export async function toggleEventInterest(eventId: string, uid: string, interested: boolean, email?: string | null) {
  if (!db) throw new Error("not connected");
  const ref = doc(db, "eventInterests", `${eventId}_${uid}`);
  if (interested) await deleteDoc(ref);
  else {
    if (await isBlocked(uid)) throw new Error("blocked");
    await setDoc(ref, { eventId, uid, createdAt: serverTimestamp() });
    // Email reminder: keep the login email in a PRIVATE doc (rules:
    // only the owner/admin can read it, never public) so the daily
    // cron can mail a reminder the day before the event.
    saveReminderEmail(uid, email).catch(() => {});
  }
}
// Private login-email store for event reminder emails. Written only by
// the owner; read only by owner/admin (see firestore.rules). Silently
// does nothing until the updated rules are published.
export async function saveReminderEmail(uid: string, email?: string | null) {
  if (!db || !uid || !email || !email.includes("@")) return;
  await setDoc(doc(db, "reminderEmails", uid),
    { uid, email: email.slice(0, 200), updatedAt: serverTimestamp() }, { merge: true });
}

// Step 5 (boss, 2026-12-28): reminder the day before an event.
// No server cron: on page load, a logged-in user who marked Interested
// in an event happening tomorrow (Asia/Dhaka) gets one in-app
// notification. Deterministic id = dedupe; silently does nothing until
// the updated notifications rules are published.
export function dhakaTomorrow(): string {
  const today = dhakaToday();
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
export async function checkEventReminders(uid: string, email?: string | null) {
  saveReminderEmail(uid, email).catch(() => {});
  if (!db || !uid) return;
  try {
    if (await isBlocked(uid)) return;
    const tomorrow = dhakaTomorrow();
    const interests = await getDocs(query(collection(db, "eventInterests"), where("uid", "==", uid)));
    if (interests.empty) return;
    const wanted = new Set(interests.docs.map((d) => (d.data() as any).eventId as string));
    const events = (await fetchEvents()).filter((e) => e.date === tomorrow && wanted.has(e.id));
    for (const e of events) {
      const ref = doc(db, "notifications", `event-reminder_${uid}_${e.id}`.slice(0, 200));
      const existing = await getDoc(ref).catch(() => null);
      if (existing?.exists()) continue;
      await setDoc(ref, {
        toUid: uid, fromUid: uid, fromName: "Event reminder", type: "event",
        postId: e.id.slice(0, 200), postTitle: e.title.slice(0, 200),
        text: `Tomorrow${e.startTime ? ` at ${prettyEventTime(e.startTime)}` : ""}${e.place || e.village ? `, ${e.place || e.village}` : ""}`.slice(0, 200),
        read: false, createdAt: serverTimestamp(),
      }).catch(() => {});
    }
  } catch {}
}
