"use client";
import { useEffect } from "react";
import { logSiteIssue } from "@/lib/monitoring";

// Watches for page errors and very slow loads, reports them for the admin.
// Renders nothing.
export default function Monitoring() {
  useEffect(() => {
    const onError = (e: ErrorEvent) =>
      logSiteIssue("error", e.message || String(e.error || "Script error"));
    const onRejection = (e: PromiseRejectionEvent) => {
      const r: any = e.reason;
      logSiteIssue("error", r?.message || String(r || "Unhandled rejection"));
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);

    // Speed: track Largest Contentful Paint; only report if the page took
    // over 6 seconds to show its main content (checked once, after load
    // has had time to settle).
    let lcp = 0;
    let observer: PerformanceObserver | null = null;
    try {
      observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) lcp = Math.max(lcp, entry.startTime);
      });
      observer.observe({ type: "largest-contentful-paint", buffered: true });
    } catch {}
    const timer = setTimeout(() => {
      observer?.disconnect();
      if (lcp > 6000) logSiteIssue("slow", `Slow load: main content took ${(lcp / 1000).toFixed(1)}s`);
    }, 12000);

    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      observer?.disconnect();
      clearTimeout(timer);
    };
  }, []);
  return null;
}
