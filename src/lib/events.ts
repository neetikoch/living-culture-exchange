import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, where, limit, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { isBlocked, linkError } from "./posts";

export type VillageEvent = {
  id: string; title: string; image: string; date: string; // YYYY-MM-DD
  startTime: string; endTime: string; // HH:MM
  place: string; village: string; district: string; organizer: string;
  freeEntry: boolean; entryText: string; description: string;
  author: string; authorId: string; authorPhoto: string; createdAt?: any;
};
export type EventInput = Omit<VillageEvent, "id" | "createdAt">;

// Today in Bangladesh (Asia/Dhaka) as YYYY-MM-DD, whatever the viewer's zone.
export function dhakaToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
export function eventStatus(date: string): "Upcoming" | "Event Day" | "Event Ended" {
  const today = dhakaToday();
  return date > today ? "Upcoming" : date === today ? "Event Day" : "Event Ended";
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
  const live = all.filter((e) => eventStatus(e.date) !== "Event Ended")
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  const ended = all.filter((e) => eventStatus(e.date) === "Event Ended")
    .sort((a, b) => (b.date + b.startTime).localeCompare(a.date + a.startTime));
  return [...live, ...ended];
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
export async function toggleEventInterest(eventId: string, uid: string, interested: boolean) {
  if (!db) throw new Error("not connected");
  const ref = doc(db, "eventInterests", `${eventId}_${uid}`);
  if (interested) await deleteDoc(ref);
  else {
    if (await isBlocked(uid)) throw new Error("blocked");
    await setDoc(ref, { eventId, uid, createdAt: serverTimestamp() });
  }
}
