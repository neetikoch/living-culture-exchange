"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser, logout } from "@/lib/firebase";
export default function ProfilePage() {
  const [user, setUser] = useState<any>(undefined);
  useEffect(() => watchUser(setUser), []);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center">
      <PageVideo name="profile" />
      {user === undefined && <p className="text-cream/80">Loading...</p>}
      {user === null && (<>
        <h1 className="gold-text font-display text-5xl">Profile</h1>
        <p className="mt-5 max-w-md text-cream/85">Login with Gmail first. Your profile is made automatically from your Google account.</p>
        <a href="/login" className="btn-outline neon-login mt-10 bg-black/40">Continue with Gmail</a>
      </>)}
      {user && (<>
        {user.photoURL && <img src={user.photoURL} alt="" className="h-28 w-28 rounded-full ring-2 ring-lantern shadow-[0_0_35px_rgba(212,175,95,0.45)]" />}
        <h1 className="gold-text mt-6 font-display text-5xl">{user.displayName || "Your Profile"}</h1>
        <p className="mt-3 text-sm text-cream/70">{user.email}</p>
        <p className="mt-5 max-w-md text-cream/85">Your profile is ready. Your stories will appear here.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href="/write" className="btn-outline neon-login bg-black/40">Write Your Story</a>
          <button className="btn-outline bg-black/40" onClick={async () => { await logout(); location.href = "/"; }}>Logout</button>
        </div>
      </>)}
    </main>
  );
}
