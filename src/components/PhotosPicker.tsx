"use client";
import { useRef, useState } from "react";
import { uploadPhoto } from "@/lib/posts";
// Boss (2026-12-28): up to 5 story photos, shown between story paragraphs.
export default function PhotosPicker({ photos, setPhotos }: { photos: string[]; setPhotos: (p: string[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr("");
    const next = [...photos];
    try {
      for (const f of Array.from(files).slice(0, 5 - next.length)) next.push(await uploadPhoto(f));
      setPhotos(next.slice(0, 5));
    } catch { setErr("A photo could not be added. Please try another photo."); if (next.length) setPhotos(next.slice(0, 5)); }
    finally { setBusy(false); }
  };
  return (
    <div className="liquid-glass p-3">
      <input ref={inputRef} type="file" accept="image/*,.heic,.heif,.avif,.bmp,.jfif" multiple className="hidden"
        onChange={(e) => { const f = e.target.files ? Array.from(e.target.files) : null; e.target.value = ""; pick(f as unknown as FileList); }} />
      <p className="mb-2 text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Photos · {photos.length}/5</p>
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {photos.map((p, i) => (
            <div key={i} className="relative overflow-hidden rounded-2xl bg-black/25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt={`Story photo ${i + 1}`} className="h-24 w-full object-cover" />
              <button type="button" aria-label={`Remove photo ${i + 1}`} disabled={busy}
                onClick={() => setPhotos(photos.filter((_, x) => x !== i))}
                className="absolute right-1 top-1 flex h-6 w-6 min-h-0 min-w-0 items-center justify-center rounded-full border border-white/60 bg-black/45 p-0 text-xs text-white backdrop-blur-md">✕</button>
            </div>
          ))}
        </div>
      )}
      {photos.length < 5 && (
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()}
          className="mt-2 flex w-full items-center justify-center rounded-2xl border border-dashed border-cream/35 bg-black/15 px-4 py-6 text-sm text-cream/80 disabled:opacity-60">
          {busy ? "Uploading..." : photos.length ? "Add more photos" : "Add a photo"}
        </button>
      )}
      <p className="mt-2 text-xs text-cream/60">Photos will appear between the paragraphs of your story.</p>
      {err && <p className="mt-2 text-center text-xs text-glow">{err}</p>}
    </div>
  );
}
