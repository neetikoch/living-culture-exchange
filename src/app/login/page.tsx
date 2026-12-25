"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { firebaseReady, loginWithGoogle, finishRedirectLogin, watchUser } from "@/lib/firebase";

export default function LoginPage() {
  const [msg, setMsg] = useState(""); const [user, setUser] = useState<any>(undefined);
  useEffect(() => {
    finishRedirectLogin().then((r:any) => { if (r?.user) setUser(r.user); }).catch(() => setMsg("Login did not finish. Try again."));
    return watchUser((u) => { setUser(u); });
  }, []);
  useEffect(() => { if (!user) return; const t = setTimeout(() => { location.href = "/profile"; }, 2500); return () => clearTimeout(t); }, [user]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <PageVideo name="login" />
      {user === null && <><h1 className="gold-text font-display text-6xl">Login</h1>
      <p className="mt-5 max-w-md text-cream/85">Sign in with Gmail to share your story. Reading is always free.</p></>}
      {user === undefined ? <p className="mt-10 text-cream/70">Loading...</p> : user ? <>
        <div className="liquid-glass neon-login welcome-anim bg-black/25 px-8 py-8 backdrop-blur-sm md:px-14"><p className="gold-text neon-heading font-display text-4xl leading-tight md:text-5xl">Welcome to Our Culture</p>
        <p className="name-anim mt-4 text-xl text-cream">{user.displayName ?? "friend"}</p></div>
        <a href="/profile" className="btn-outline neon-login mt-8 bg-black/40">Go to My Profile</a>
      </> : <button className="btn-outline mt-10 bg-black/40" onClick={async () => {
        try { const r = await loginWithGoogle(); if (r) setUser(r.user); }
        catch (e:any) { setMsg(firebaseReady ? `Login did not finish (${e?.code || "error"}). Try again.` : "Firebase connection is the next setup."); }
      }}>Continue with Google</button>}
      {msg && <p className="mt-5 text-sm text-glow">{msg}</p>}
    </main>
  );
}
