import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";

// Nalorna form notification relay (boss 2027-01-02).
// Brevo key lives only in this project's Vercel env (sensitive,
// cannot be copied out), so Nalorna's server route forwards the
// validated submission here with a shared secret. Recipient is
// FIXED to boss — this endpoint can never relay mail elsewhere.
// Env (never committed): NALORNA_NOTIFY_SECRET, BREVO_API_KEY,
// EMAIL_FROM.

const BOSS_EMAIL = "neetiranjankoch@gmail.com";
const PROJECTS = ["Website", "WordPress", "Logo", "UI Design"];
const TOPICS = ["After-launch help", "Report an issue", "Ask a question", "Update my website"];
const BUDGETS = ["$199 – $299", "$300 – $499", "$500 – $999", "$1,000+", "Not sure yet"];
const TIMELINES = ["As soon as possible", "Within 2 weeks", "Within a month", "Flexible"];

// Best-effort in-memory rate limit (per warm instance).
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 10;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max) : "";
const list = (v: unknown, allowed: string[]) =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && allowed.includes(x)))] : [];

export async function POST(req: Request) {
  const secret = process.env.NALORNA_NOTIFY_SECRET || "";
  const given = req.headers.get("x-nalorna-secret") || "";
  const ok =
    secret.length > 20 &&
    given.length === secret.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (limited(ip)) return NextResponse.json({ error: "rate limited" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  const source = body.source === "support" ? "support" : body.source === "hire" ? "hire" : "";
  const name = str(body.name, 80);
  const email = str(body.email, 120).toLowerCase();
  const message = str(body.message, 2000);
  const projectTypes = list(body.projectTypes, PROJECTS);
  const topics = list(body.topics, TOPICS);
  const budget = BUDGETS.includes(body.budget as string) ? (body.budget as string) : "";
  const timeline = TIMELINES.includes(body.timeline as string) ? (body.timeline as string) : "";

  if (
    !source ||
    name.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
    message.length < 10 ||
    (source === "hire" && projectTypes.length === 0) ||
    (source === "support" && topics.length === 0)
  )
    return NextResponse.json({ error: "invalid" }, { status: 422 });

  if (!process.env.BREVO_API_KEY || !process.env.EMAIL_FROM)
    return NextResponse.json({ configured: false }, { status: 503 });

  const kind = source === "hire" ? "Hire request" : "Support message";
  const detail =
    source === "hire"
      ? `Project: ${projectTypes.join(" + ")}\nBudget: ${budget || "-"}\nTimeline: ${timeline || "-"}`
      : `Topic: ${topics.join(" + ")}`;
  const subject = `Nalorna ${kind}: ${name}`;
  const text = `${kind} from Nalorna website\n\nName: ${name}\nEmail: ${email}\n${detail}\n\nMessage:\n${message}\n\nReply to this email to answer ${name}. Full record is saved in Firebase nalorna_messages.`;
  const html = `<h2>${esc(kind)} — Nalorna</h2><p><b>Name:</b> ${esc(name)}<br><b>Email:</b> ${esc(email)}<br>${esc(detail).replace(/\n/g, "<br>")}</p><p>${esc(message).replace(/\n/g, "<br>")}</p><p>Reply to this email to answer ${esc(name)}. Full record is saved in Firebase <i>nalorna_messages</i>.</p>`;

  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      sender: { email: process.env.EMAIL_FROM, name: "Nalorna" },
      to: [{ email: BOSS_EMAIL }],
      replyTo: { email, name },
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });
  if (!r.ok) return NextResponse.json({ sent: false }, { status: 502 });
  return NextResponse.json({ sent: true });
}
