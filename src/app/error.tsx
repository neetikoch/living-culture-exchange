"use client";
import { useEffect } from "react";
import { logSiteIssue } from "@/lib/monitoring";

// React error boundary: if a page crashes while rendering, show a friendly
// fallback instead of a blank screen, and report it for the admin.
export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { logSiteIssue("error", error?.message || "Page crashed"); }, [error]);
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 pb-24 pt-32 text-center">
      <h1 className="gold-text font-display text-5xl">Something went wrong</h1>
      <p className="mt-4 text-cream/75">This page hit a problem. Please try again.</p>
      <button className="btn-outline neon-login mt-8 px-6 py-2.5" onClick={() => reset()}>Try again</button>
      <a href="/" className="btn-outline mt-3 px-6 py-2.5">Go home</a>
    </main>
  );
}
