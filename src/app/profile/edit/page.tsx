"use client";
import { useEffect, useState } from "react";
import PageVideo from "@/components/PageVideo";
import { watchUser } from "@/lib/firebase";
import { loadProfile, saveProfile, compressAvatar, compressCover } from "@/lib/profile";
export default function EditProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState(""); const [village, setVillage] = useState("");
  const [district, setDistrict] = useState(""); const [bio, setBio] = useState("");
  const [photo, setPhoto] = useState(""); const [cover, setCover] = useState(""); const [username, setUsername] = useState(""); const [msg, setMsg] = useState("");
  useEffect(() => watchUser((u) => {
    setUser(u);
    if (u) {
      loadProfile(u.uid).then((saved) => {
        setName(saved.name || u.displayName || ""); setVillage(saved.village || "");
        setDistrict(saved.district || ""); setBio(saved.bio || ""); setPhoto(saved.photo || u.photoURL || ""); setCover(saved.cover || ""); setUsername(saved.username || "");
      });
    }
  }), []);
  const pick = (f: File | undefined) => {
    if (!f) return;
    compressAvatar(f).then(setPhoto).catch(() => {});
  };
  const save = async () => {
    if (!user) return;
    try { await saveProfile(user.uid, { name, village, district, bio, photo, cover, username: username.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase(), joinedAt: Date.now() }); setMsg("Profile saved."); }
    catch { setMsg("Saved on this device only. Try again."); }
  };
  const input = "liquid-glass w-full rounded-2xl bg-black/40 px-4 py-3 text-sm normal-case tracking-normal text-cream placeholder:text-cream/50";
  return (
    <main className="flex min-h-screen flex-col items-center px-6 py-24 text-center">
      <PageVideo name="profile" />
      <h1 className="gold-text font-display text-5xl">Edit Profile</h1>
      {!user && <><p className="mt-5 text-cream/85">Login first.</p><a href="/login" className="btn-outline neon-login mt-8 bg-black/40">Continue with Gmail</a></>}
      {user && (
        <div className="mt-10 flex w-full max-w-md flex-col gap-4">
          <div id="photo" className="flex flex-col items-center gap-3">
            {photo && <img src={photo} alt="" className="h-28 w-28 rounded-full object-cover ring-2 ring-lantern" />}
            <label className="btn-outline cursor-pointer bg-black/40">Upload Profile Picture
              <input type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
          </div>
          <div className="flex flex-col items-center gap-3">
            {cover && <img src={cover} alt="" className="h-32 w-full rounded-3xl object-cover ring-1 ring-lantern" />}
            <label className="btn-outline cursor-pointer bg-black/40">Upload Cover Photo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) compressCover(f).then(setCover).catch(() => {}); }} />
            </label>
          </div>
          <input className={input} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={input} placeholder="Username (like neetikoch)" value={username} onChange={(e) => setUsername(e.target.value)} />
          <input className={input} placeholder="Village" value={village} onChange={(e) => setVillage(e.target.value)} />
          <input className={input} placeholder="District" value={district} onChange={(e) => setDistrict(e.target.value)} />
          <textarea className={input} placeholder="About you" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
          <button className="btn-outline neon-login bg-black/40" onClick={save}>Save Profile</button>
          {msg && <p className="text-sm text-glow">{msg}</p>}
        </div>
      )}
    </main>
  );
}
