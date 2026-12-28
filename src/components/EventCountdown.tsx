"use client";
import { useEffect, useState } from "react";
export default function EventCountdown({ date, startTime, endTime, endDate, className = "" }: { date: string; startTime?: string; endTime?: string; endDate?: string; className?: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const diff = new Date(`${date}T${startTime || "00:00"}:00+06:00`).getTime() - now;
  if (diff <= 0) {
    const end = new Date(`${endDate && endDate > date ? endDate : date}T${endTime || "23:59"}:00+06:00`).getTime();
    return <p className={className}>{end && now <= end ? "Happening now" : "Event Ended"}</p>;
  }
  const d = Math.floor(diff / 86400000), h = Math.floor(diff / 3600000) % 24,
    m = Math.floor(diff / 60000) % 60, sec = Math.floor(diff / 1000) % 60;
  const parts = [d ? `${d}d` : "", h ? `${h}h` : "", `${m}m`, `${sec}s`].filter(Boolean);
  return <p className={className}>Starts in {parts.join(" ")}</p>;
}
