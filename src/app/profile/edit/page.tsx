"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { loadProfile, saveProfile, compressAvatar, usernameTaken } from "@/lib/profile";
export default function EditProfilePage() {
  const [user, setUser] = useState<any>(undefined);
  const [name, setName] = useState(""); const [village, setVillage] = useState("");
  const [district, setDistrict] = useState(""); const [bio, setBio] = useState("");
  const [photo, setPhoto] = useState(""); const [username, setUsername] = useState(""); const [loaded, setLoaded] = useState(false); const [joinedAt, setJoinedAt] = useState<number | undefined>(undefined); const [msg, setMsg] = useState(""); const [sugs, setSugs] = useState<string[]>([]);
  useEffect(() => watchUser((u) => {
    setUser(u);
    if (u) {
      loadProfile(u.uid).then((saved) => {
        setName(saved.name || u.displayName || ""); setVillage(saved.village || "");
        setDistrict(saved.district || ""); setBio(saved.bio || ""); setPhoto(saved.photo || u.photoURL || ""); setUsername(saved.username || ""); setJoinedAt(saved.joinedAt); setLoaded(true);
        if (!saved.username) suggest(saved.name || u.displayName || "", saved.village || "");
      });
    }
  }), []);
  const pick = (f: File | undefined) => {
    if (!f) return;
    compressAvatar(f).then(setPhoto).catch(() => {});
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
      {user === undefined && <p className="mt-5 text-cream/70">Loading...</p>}
      {user === null && <><p className="mt-5 text-cream/85">Login first.</p><a href="/login" className="btn-outline neon-login mt-8 bg-black/40">Continue with Google</a></>}
      {user && (
        <div className="mt-10 flex w-full max-w-md flex-col gap-4">
          <div id="photo" className="flex flex-col items-center gap-3">
            {photo && <img src={photo} alt="" className="h-28 w-28 rounded-full object-cover ring-2 ring-lantern" />}
            <label className="btn-outline cursor-pointer bg-black/40">Upload Profile Picture
              <input type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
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
