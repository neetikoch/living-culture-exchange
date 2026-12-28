"use client";
import { useRef, useState } from "react";
import { uploadPhoto } from "@/lib/posts";

export default function PhotoPicker({ photo, setPhoto }: { photo: string; setPhoto: (p: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(""); const [preview, setPreview] = useState("");
  const pick = async (f?: File | null) => {
    if (!f) return;
    setBusy(true); setErr(""); setPreview(URL.createObjectURL(f));
    try { setPhoto(await uploadPhoto(f)); }
    catch { setErr("Photo could not be added. Please try another photo."); }
    finally { setBusy(false); setPreview(""); }
  };
  return (
    <div className="liquid-glass overflow-hidden p-3">
      <input ref={inputRef} type="file" accept="image/*,.heic,.heif,.avif,.bmp,.jfif" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; pick(f); }} />
      {(preview || photo) ? (
        <div>
          <div className="overflow-hidden rounded-2xl bg-black/25">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview || photo} alt="Story photo preview" className="mx-auto block h-auto max-h-[70vh] w-full object-contain" />
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <button type="button" disabled={busy} onClick={() => inputRef.current?.click()}
              className="btn-outline px-4 py-1.5 text-xs uppercase tracking-[0.14em] text-cream disabled:opacity-60">
              {busy ? "Uploading..." : "Change"}
            </button>
            <button type="button" disabled={busy} onClick={() => setPhoto("")}
              className="btn-outline px-4 py-1.5 text-xs uppercase tracking-[0.14em] text-cream disabled:opacity-60">
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center rounded-2xl border border-dashed border-cream/35 bg-black/15 px-4 py-8 text-sm text-cream/80 disabled:opacity-60">
          {busy ? "Uploading..." : "Add a photo"}
        </button>
      )}
      {err && <p className="mt-2 text-center text-xs text-glow">{err}</p>}
    </div>
  );
}
