import { NextResponse } from "next/server";
import sharp from "sharp";
// @ts-ignore - no types shipped
import heicConvert from "heic-convert";
// @ts-ignore - no types shipped
import bmpJs from "bmp-js";

// Profile-picture conversion for photos the browser cannot decode itself
// (HEIC/HEIF from phones, some AVIF/BMP). The browser tries first and only
// sends the original file here when local decoding fails. We return a
// 400x400 JPEG data URL, same shape the client-side compressor produces.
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

const conversionsByUser = new Map<string, number[]>();
function rateLimited(uid: string): boolean {
  const now = Date.now();
  const hourAgo = now - 3600_000;
  const recent = (conversionsByUser.get(uid) || []).filter((t) => t > hourAgo);
  if (recent.length >= 30) {
    conversionsByUser.set(uid, recent);
    return true;
  }
  recent.push(now);
  conversionsByUser.set(uid, recent);
  return false;
}

function isHeic(buf: Buffer): boolean {
  // ISO-BMFF: bytes 4-8 "ftyp", then a brand like heic/heix/hevc/mif1/msf1.
  if (buf.length < 12 || buf.toString("ascii", 4, 8) !== "ftyp") return false;
  const brand = buf.toString("ascii", 8, 12).toLowerCase();
  return ["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs", "mif1", "mif2", "msf1", "heif"].includes(brand);
}

async function toAvatarJpeg(input: Buffer): Promise<Buffer> {
  let buf = input;
  if (isHeic(buf)) {
    const jpeg = await heicConvert({ buffer: buf, format: "JPEG", quality: 0.9 });
    buf = Buffer.from(jpeg);
  } else if (buf.length > 2 && buf[0] === 0x42 && buf[1] === 0x4d) {
    // BMP: sharp cannot read it, decode with bmp-js into raw RGBA.
    const decoded = bmpJs.decode(buf);
    const data = Buffer.from(decoded.data);
    // bmp-js returns [A,B,G,R] order; swap into RGBA with opaque alpha.
    for (let i = 0; i + 3 < data.length; i += 4) {
      const b = data[i + 1];
      data[i] = data[i + 3];
      data[i + 1] = data[i + 2];
      data[i + 2] = b;
      data[i + 3] = 255;
    }
    return sharp(data, { raw: { width: decoded.width, height: decoded.height, channels: 4 } })
      .resize(400, 400, { fit: "cover" })
      .jpeg({ quality: 80 })
      .toBuffer();
  }
  // sharp covers JPG, PNG, WebP, GIF, AVIF (and TIFF/SVG).
  return sharp(buf)
    .rotate()
    .resize(400, 400, { fit: "cover" })
    .jpeg({ quality: 80 })
    .toBuffer();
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
    if (!file) return NextResponse.json({ error: "no file" }, { status: 400 });
    // Vercel function payloads cap around 4.5MB; keep a clear margin.
    if (file.size > 4_000_000) {
      return NextResponse.json({ error: "photo too large" }, { status: 413 });
    }
    const input = Buffer.from(await file.arrayBuffer());
    const jpeg = await toAvatarJpeg(input);
    return NextResponse.json({ dataUrl: `data:image/jpeg;base64,${jpeg.toString("base64")}` });
  } catch (e) {
    console.error("Avatar conversion failed:", e);
    return NextResponse.json({ error: "could not read that photo" }, { status: 422 });
  }
}
