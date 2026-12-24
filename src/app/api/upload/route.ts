import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
export async function POST(req: Request) {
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
