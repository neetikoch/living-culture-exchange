"use client";
import { useEffect, useState } from "react";
export default function EventCountdown({ date, startTime, className = "" }: { date: string; startTime?: string; className?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = new Date(`${date}T${startTime || "00:00"}:00+06:00`).getTime() - now;
  if (diff <= 0) return <p className={className}>Event Ended</p>;
  const d = Math.floor(diff / 86400000), h = Math.floor(diff / 3600000) % 24,
    m = Math.floor(diff / 60000) % 60, sec = Math.floor(diff / 1000) % 60;
  const parts = [d ? `${d}d` : "", h ? `${h}h` : "", `${m}m`, `${sec}s`].filter(Boolean);
  return <p className={className}>Starts in {parts.join(" ")}</p>;
}
