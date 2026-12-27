"use client";
import { useEffect, useRef, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { loadProfile, saveProfile, compressAvatar, usernameTaken } from "@/lib/profile";
import { logSiteIssue } from "@/lib/monitoring";
export default function EditProfilePage() {
  const [user, setUser] = useState<any>(undefined);
  const [name, setName] = useState(""); const [village, setVillage] = useState("");
  const [district, setDistrict] = useState(""); const [bio, setBio] = useState("");
  const [photo, setPhoto] = useState(""); const [username, setUsername] = useState(""); const [loaded, setLoaded] = useState(false); const [joinedAt, setJoinedAt] = useState<number | undefined>(undefined); const [msg, setMsg] = useState(""); const [sugs, setSugs] = useState<string[]>([]); const [photoState, setPhotoState] = useState<"idle" | "saving" | "saved" | "error">("idle"); const pickedPhoto = useRef(false);
  useEffect(() => watchUser((u) => {
    setUser(u);
    if (u) {
      loadProfile(u.uid).then((saved) => {
        setName(saved.name || u.displayName || ""); setVillage(saved.village || "");
        setDistrict(saved.district || ""); setBio(saved.bio || ""); if (!pickedPhoto.current) setPhoto(saved.photo || u.photoURL || ""); setUsername(saved.username || ""); setJoinedAt(saved.joinedAt); setLoaded(true);
        if (!saved.username) suggest(saved.name || u.displayName || "", saved.village || "");
      });
    }
  }), []);
  const pick = async (f: File | undefined) => {
    if (!f || !user) return;
    if (!f.type.startsWith("image/") && !/\.(jpe?g|png|webp|gif|avif|bmp|heic|heif|jfif|tiff?)$/i.test(f.name)) {
      setPhotoState("error"); setMsg("That file is not a picture. Please choose a photo from your gallery."); return;
    }
    pickedPhoto.current = true;
    setPhotoState("saving"); setMsg("Uploading profile picture...");
    try {
      const dataUrl = await compressAvatar(f);
      setPhoto(dataUrl);
      // Save the picture right away — no separate Save tap needed.
      await saveProfile(user.uid, { photo: dataUrl });
      try {
        const prev = JSON.parse(localStorage.getItem("lce-user") || "null") || {};
        if (prev.uid === user.uid) localStorage.setItem("lce-user", JSON.stringify({ ...prev, profilePhoto: dataUrl }));
      } catch {}
      window.dispatchEvent(new CustomEvent("lce-profile-photo", { detail: dataUrl }));
      setPhotoState("saved"); setMsg("Profile picture saved.");
      setTimeout(() => setPhotoState((v) => (v === "saved" ? "idle" : v)), 4000);
    } catch (e: any) {
      console.error("Profile picture upload failed:", e);
      logSiteIssue("error", `profile-photo upload failed: ${e?.code || ""} ${e?.message || e}`, true);
      setPhotoState("error");
      setMsg(e instanceof Error && e.message === "photo too large"
        ? "That photo is too large. Please choose a smaller photo."
        : "Profile picture could not be uploaded. Please try another photo.");
    }
  };
  const suggest = async (forName?: string, forVillage?: string) => {
    const base = ((forName ?? name) || "storyteller").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/).join("") || "storyteller";
    const vil = (forVillage ?? village).toLowerCase().replace(/[^a-z0-9]/g, "");
    const cands = [...new Set([base, base + "_stories", (vil ? base + "_" + vil : base + "01"), base + Math.floor(10 + Math.random() * 89), "the" + base, base + "_village"])];
    // Show suggestions instantly, then drop any that turn out taken.
    setSugs(cands.slice(0, 4));
    if (!user?.uid) return;
    const checked = await Promise.all(cands.map(async (c) => ({ c, taken: await usernameTaken(c, user.uid).catch(() => false) })));
    const free = checked.filter((x) => !x.taken).map((x) => x.c);
    setSugs(free.length ? free.slice(0, 4) : [base + Math.floor(100 + Math.random() * 899)]);
  };
  const save = async () => {
    if (!user) return;
    const clean = username.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase();
    if (clean && await usernameTaken(clean, user.uid).catch(() => false)) { setMsg("This username is already taken. Try another one."); return; }
    try { await saveProfile(user.uid, { name, village, district, bio, photo, username: clean, joinedAt: joinedAt || Date.now() }); setMsg("Profile saved."); }
    catch (e: any) {
      console.error("Profile save failed:", e);
      if (e?.message === "username-taken") setMsg("This username is already taken. Try another one.");
      else if (e?.message === "username-reserved") setMsg("This username cannot be used. Try another one.");
      else setMsg("Saved on this device only. Try again.");
    }
  };
  const input = "liquid-glass w-full rounded-2xl bg-black/40 px-4 py-3 text-sm normal-case tracking-normal text-cream placeholder:text-cream/50";
  return (
    <main className="flex min-h-screen flex-col items-center px-6 py-24 text-center">
      <PageVideo name="profile" />
      <h1 className="gold-text font-display text-5xl">Edit Profile</h1>
      {(user === undefined || (user && !loaded)) && (
        <div className="mt-10 flex w-full max-w-md flex-col gap-4" aria-label="Loading edit profile" aria-busy="true">
          <div className="flex flex-col items-center gap-3">
            <span className="skeleton block h-28 w-28 rounded-full ring-2 ring-lantern/40" />
            <span className="skeleton block h-11 w-56 max-w-full rounded-full" />
          </div>
          {[64, 72].map((w, i) => (
            <div key={i}>
              <span className="skeleton mb-1 block h-3 rounded-full" style={{ width: w }} />
              <span className="skeleton block h-12 w-full rounded-2xl" />
            </div>
          ))}
          <span className="skeleton block h-11 w-44 rounded-full" />
          {[56, 64].map((w, i) => (
            <div key={i}>
              <span className="skeleton mb-1 block h-3 rounded-full" style={{ width: w }} />
              <span className="skeleton block h-12 w-full rounded-2xl" />
            </div>
          ))}
          <div>
            <span className="skeleton mb-1 block h-3 w-20 rounded-full" />
            <span className="skeleton block h-[104px] w-full rounded-2xl" />
          </div>
          <span className="skeleton block h-12 w-full rounded-full" />
        </div>
      )}
      {user === null && <><p className="mt-5 text-cream/85">Login first.</p><a href="/login" className="btn-outline neon-login mt-8 bg-black/40">Continue with Google</a></>}
      {user && loaded && (
        <div className="mt-10 flex w-full max-w-md flex-col gap-4">
          <div id="photo" className="flex flex-col items-center gap-3">
            <div className="relative">
              {photo && <img src={photo} alt="" className={`h-28 w-28 rounded-full object-cover ring-2 ring-lantern ${photoState === "saving" ? "opacity-60" : ""}`} />}
              {photoState === "saving" && <span className="absolute inset-0 flex items-center justify-center"><span className="animate-pulse rounded-full bg-black/60 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-cream">Uploading...</span></span>}
              {photoState === "saved" && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-lantern/80 bg-black/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-lantern shadow-[0_0_20px_rgba(212,175,95,0.55)]">✓ Saved</span>}
            </div>
            <label className={`btn-outline bg-black/40 ${photoState === "saving" ? "pointer-events-none opacity-70" : "cursor-pointer"}`}>{photoState === "saving" ? "Uploading..." : "Upload Profile Picture"}
              <input type="file" accept="image/*,.heic,.heif,.avif,.bmp,.jfif" className="hidden" disabled={photoState === "saving"} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; pick(f); }} />
            </label>
          </div>
          <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Your Name</span><input className={`${input} w-full`} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Username</span><input className={`${input} w-full`} placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} /></label>
          <button type="button" className="btn-outline self-start bg-black/40" onClick={() => suggest()}>Suggest Username</button>
          {sugs.length > 0 && <div className="flex flex-wrap gap-2">{sugs.map((x) => <button key={x} type="button" onClick={() => setUsername(x)} className="liquid-glass rounded-full px-4 py-2 text-xs normal-case tracking-normal text-glow">@{x}</button>)}</div>}
          <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">Village</span><input className={`${input} w-full`} placeholder="Village" value={village} onChange={(e) => setVillage(e.target.value)} /></label>
          <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">District</span><input className={`${input} w-full`} placeholder="District" value={district} onChange={(e) => setDistrict(e.target.value)} /></label>
          <label className="block"><span className="mb-1 block text-left text-[11px] uppercase tracking-[0.18em] text-lantern">About You</span><textarea className={`${input} w-full`} placeholder="About you" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} /></label>
          <button className="btn-outline neon-login bg-black/40" onClick={save} disabled={!loaded}>{loaded ? "Save Profile" : "Loading..."}</button>
          {msg && <p className="text-sm text-glow">{msg}</p>}
        </div>
      )}
    </main>
  );
}
