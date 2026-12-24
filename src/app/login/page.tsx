"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { firebaseReady, loginWithGoogle, finishRedirectLogin, watchUser } from "@/lib/firebase";

export default function LoginPage() {
  const [msg, setMsg] = useState("");
  useEffect(() => {
    finishRedirectLogin().then((r:any) => { if (r?.user) setMsg(`Welcome, ${r.user.displayName ?? "friend"}`); }).catch(() => setMsg("Login did not finish. Try again."));
    return watchUser((u) => { if (u) setMsg(`Welcome, ${u.displayName ?? "friend"}`); });
  }, []);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <PageVideo name="login" />
      <h1 className="gold-text font-display text-6xl">Login</h1>
      <p className="mt-5 max-w-md text-cream/85">Sign in with Gmail to share your story. Reading is always free.</p>
      <button className="btn-outline mt-10 bg-black/40" onClick={async () => {
        try { const r = await loginWithGoogle(); if (r) setMsg(`Welcome, ${r.user.displayName ?? "friend"}`); }
        catch (e:any) { setMsg(firebaseReady ? `Login did not finish (${e?.code || "error"}). Try again.` : "Firebase connection is the next setup."); }
      }}>Continue with Google</button>
      {msg && <p className="mt-5 text-sm text-glow">{msg}</p>}
    </main>
  );
}
