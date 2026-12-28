"use client";
import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { uploadPhoto } from "@/lib/posts";
// Boss (2026-12-28): up to 5 story photos, shown between story paragraphs.
export default function PhotosPicker({ photos, setPhotos, onBusyChange }: { photos: string[]; setPhotos: Dispatch<SetStateAction<string[]>>; onBusyChange?: (b: boolean) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0); const [err, setErr] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);
  const pick = async (files: File[]) => {
    const chosen = files.slice(0, Math.max(0, 5 - photos.length - previews.length));
    if (!chosen.length) return;
    setErr(""); onBusyChange?.(true); setBusy((b) => b + chosen.length);
    setPreviews((p) => [...p, ...chosen.map((f) => URL.createObjectURL(f))]);
    const results = await Promise.allSettled(chosen.map((f) => uploadPhoto(f)));
    const ok = results.filter((r): r is PromiseFulfilledResult<string> => r.status === "fulfilled").map((r) => r.value);
    if (ok.length) setPhotos((prev) => [...prev, ...ok].slice(0, 5));
    if (ok.length < chosen.length) setErr(`${chosen.length - ok.length} photo could not be added. Please try again.`);
    setPreviews([]); onBusyChange?.(false); setBusy((b) => Math.max(0, b - chosen.length));
  };
  const shown = [...photos, ...previews].slice(0, 5);
  return (
    <div className="liquid-glass p-3">
      <input ref={inputRef} type="file" accept="image/*,.heic,.heif,.avif,.bmp,.jfif" multiple className="hidden"
        onChange={(e) => { const f = e.target.files ? Array.from(e.target.files) : []; e.target.value = ""; pick(f); }} />
      <p className="mb-2 text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Photos · {shown.length}/5{busy ? ` · Uploading ${busy}...` : ""}</p>
      {shown.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {shown.map((p, i) => (
            <div key={i} className="relative overflow-hidden rounded-2xl bg-black/25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt={`Story photo ${i + 1}`} className="h-24 w-full object-cover" />
              {i < photos.length && (
                <button type="button" aria-label={`Remove photo ${i + 1}`}
                  onClick={() => setPhotos((prev) => prev.filter((_, x) => x !== i))}
                  className="absolute right-1 top-1 flex h-6 w-6 min-h-0 min-w-0 items-center justify-center rounded-full border border-white/60 bg-black/45 p-0 text-xs text-white backdrop-blur-md">✕</button>
              )}
            </div>
          ))}
        </div>
      )}
      {shown.length < 5 && (
        <button type="button" onClick={() => inputRef.current?.click()}
          className="mt-2 flex w-full items-center justify-center rounded-2xl border border-dashed border-cream/35 bg-black/15 px-4 py-6 text-sm text-cream/80">
          {shown.length ? "Add more photos" : "Add a photo"}
        </button>
      )}
      <p className="mt-2 text-xs text-cream/60">Photos will appear between the paragraphs of your story.{busy ? " Wait for uploading to finish before publishing." : ""}</p>
      {err && <p className="mt-2 text-center text-xs text-glow">{err}</p>}
    </div>
  );
}
