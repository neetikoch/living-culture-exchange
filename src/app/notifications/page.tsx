"use client";
import { useEffect, useRef, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import {
  watchNotifications, markNotificationRead, markAllNotificationsRead,
  type AppNotification,
} from "@/lib/posts";

function timeAgo(createdAt: any): string {
  const seconds = createdAt?.seconds;
  if (!seconds) return "just now";
  const diff = Math.max(0, Date.now() / 1000 - seconds);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(seconds * 1000).toLocaleDateString();
}

function Icon({ type }: { type: AppNotification["type"] }) {
  const common = {
    width: 18, height: 18, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const, "aria-hidden": true,
  };
  if (type === "love")
    return (<svg {...common}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>);
  if (type === "comment")
    return (<svg {...common}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>);
  if (type === "event")
    return (<svg {...common}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>);
  return (<svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6" /><path d="M22 11h-6" /></svg>);
}

function label(n: AppNotification): string {
  if (n.type === "love") return `${n.fromName} loved your story${n.postTitle ? ` "${n.postTitle}"` : ""}`;
  if (n.type === "comment") return `${n.fromName} commented${n.postTitle ? ` on "${n.postTitle}"` : ""}${n.text ? `: ${n.text}` : ""}`;
  if (n.type === "event") return `Reminder: "${n.postTitle || "Event"}" is tomorrow${n.text ? ` — ${n.text.replace(/^Tomorrow ?/, "")}` : ""}`;
  return `${n.fromName} started following you`;
}

export default function NotificationsPage() {
  const [user, setUser] = useState<any>(undefined);
  const [items, setItems] = useState<AppNotification[] | null>(null);
  useEffect(() => watchUser(setUser), []);
  useEffect(() => {
    if (!user?.uid) return;
    return watchNotifications(user.uid, setItems);
  }, [user?.uid]);
  // Opening the notifications page marks everything read (bell badge
  // clears), while this visit still shows which ones were new.
  const markedFor = useRef("");
  useEffect(() => {
    if (!user?.uid || !items || markedFor.current === user.uid) return;
    const unread = items.filter((n) => !n.read).map((n) => n.id);
    if (!unread.length) return;
    markedFor.current = user.uid;
    markAllNotificationsRead(unread);
  }, [user?.uid, items]);

  const unreadIds = (items || []).filter((n) => !n.read).map((n) => n.id);

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32">
      <PageVideo name="people" />
      <h1 className="gold-text text-center font-display text-6xl">Notifications</h1>

      {(user === undefined || (user && items === null)) && (
        <div className="mt-12 grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="liquid-glass flex items-center gap-4 p-5">
              <span className="skeleton block h-11 w-11 shrink-0 rounded-full" />
              <span className="skeleton block h-4 w-2/3 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {user === null && (
        <div className="liquid-glass mx-auto mt-12 max-w-md p-8 text-center">
          <p className="font-display text-2xl">Login to see your notifications</p>
          <a href="/login" className="btn-outline neon-login mt-6 inline-block bg-black/40 px-6 py-2">Login</a>
        </div>
      )}

      {user && items !== null && items.length === 0 && (
        <div className="liquid-glass mx-auto mt-12 max-w-md p-8 text-center">
          <p className="font-display text-2xl">No notifications yet</p>
          <p className="mt-2 text-sm text-cream/75">
            When someone loves or comments on your story, or follows you, it will appear here.
          </p>
        </div>
      )}

      {user && items !== null && items.length > 0 && (
        <>
          {unreadIds.length > 0 && (
            <div className="mt-10 flex justify-end">
              <button
                className="btn-outline neon-login bg-black/40 px-5 py-1.5 text-[10px]"
                onClick={() => {
                  setItems(items.map((n) => ({ ...n, read: true })));
                  markAllNotificationsRead(unreadIds);
                }}
              >
                Mark all read
              </button>
            </div>
          )}
          <div className="mt-6 grid gap-3">
            {items.map((n) => (
              <a
                key={n.id}
                href={n.type === "event" ? "/events" : n.type === "follow" || !n.postId ? `/people/${n.fromUid}` : `/stories/${n.postId}`}
                onClick={async (e) => {
                  // Wait for the read update before navigating, otherwise
                  // the page load can cancel it and the badge stays.
                  if (!n.read) {
                    e.preventDefault();
                    setItems(items.map((x) => x.id === n.id ? { ...x, read: true } : x));
                    await markNotificationRead(n.id);
                    location.href = n.type === "event" ? "/events" : n.type === "follow" || !n.postId ? `/people/${n.fromUid}` : `/stories/${n.postId}`;
                  }
                }}
                className={`liquid-glass flex items-center gap-4 p-5 ${n.read ? "opacity-75" : "border-lantern/70 shadow-[0_0_24px_rgba(212,175,95,0.25)]"}`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${n.read ? "border-white/30 text-cream/70" : "border-lantern text-lantern"}`}>
                  <Icon type={n.type} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-relaxed text-cream">{label(n)}</span>
                  <span className="mt-1 block text-xs text-glow">{timeAgo(n.createdAt)}</span>
                </span>
                {!n.read && <span aria-label="Unread" className="h-2.5 w-2.5 shrink-0 rounded-full bg-lantern shadow-[0_0_10px_rgba(212,175,95,0.9)]" />}
              </a>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
