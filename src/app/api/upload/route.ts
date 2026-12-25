import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

// Only a signed-in user may upload. The browser sends its Firebase ID token;
// we verify it with Google before touching storage, so strangers cannot
// fill our photo storage through this door.
async function verifyUser(req: Request): Promise<string | null> {
  const header = req.headers.get("authorization") || "";
  const idToken = header.startsWith("Bearer ") ? header.slice(7) : "";
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!idToken || !apiKey) return null;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.users?.[0]?.localId || null;
  } catch {
    return null;
  }
}

// Server-side rate limit: one user may upload at most 30 photos per hour.
// A normal story needs one photo, so real users never feel this; a spammer
// filling our storage hits the wall.
const uploadsByUser = new Map<string, number[]>();
function rateLimited(uid: string): boolean {
  const now = Date.now();
  const hourAgo = now - 3600_000;
  const recent = (uploadsByUser.get(uid) || []).filter((t) => t > hourAgo);
  if (recent.length >= 30) {
    uploadsByUser.set(uid, recent);
    return true;
  }
  recent.push(now);
  uploadsByUser.set(uid, recent);
  return false;
}

export async function POST(req: Request) {
  const uid = await verifyUser(req);
  if (!uid) {
    return NextResponse.json({ error: "login required" }, { status: 401 });
  }
  if (rateLimited(uid)) {
    return NextResponse.json({ error: "too many uploads, try later" }, { status: 429 });
  }
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file || !file.type.startsWith("image/")) return NextResponse.json({ error: "image only" }, { status: 400 });
    if (file.size > 2_000_000) return NextResponse.json({ error: "too big" }, { status: 400 });
    const ext = file.type === "image/webp" ? "webp" : "jpg";
    const blob = await put(`photos/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`, file, { access: "public", contentType: file.type });
    return NextResponse.json({ url: blob.url });
  } catch {
    return NextResponse.json({ error: "upload failed" }, { status: 500 });
  }
}
