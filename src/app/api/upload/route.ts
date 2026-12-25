import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

// Only a signed-in user may upload. The browser sends its Firebase ID token;
// we verify it with Google before touching storage, so strangers cannot
// fill our photo storage through this door.
async function verifyUser(req: Request): Promise<boolean> {
  const header = req.headers.get("authorization") || "";
  const idToken = header.startsWith("Bearer ") ? header.slice(7) : "";
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!idToken || !apiKey) return false;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return false;
    const data = await res.json();
    return Array.isArray(data.users) && data.users.length > 0;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!(await verifyUser(req))) {
    return NextResponse.json({ error: "login required" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file || !file.type.startsWith("image/")) return NextResponse.json({ error: "image only" }, { status: 400 });
    if (file.size > 2_000_000) return NextResponse.json({ error: "too big" }, { status: 400 });
    const blob = await put(`photos/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`, file, { access: "public", contentType: "image/jpeg" });
    return NextResponse.json({ url: blob.url });
  } catch {
    return NextResponse.json({ error: "upload failed" }, { status: 500 });
  }
}
