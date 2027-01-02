import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";

// Nalorna form notification relay (boss 2027-01-02).
// Brevo key lives only in this project's Vercel env (sensitive,
// cannot be copied out), so Nalorna's server route forwards the
// validated submission here with a shared secret. Boss mail goes
// to a FIXED recipient. Hire submissions also get a client
// confirmation (boss approved 2027-01-02 18:16 +06) to the
// validated form email only, from a fixed template: no user
// message, no arbitrary subject/body, enum fields only, plus
// per-IP and per-recipient rate limits against spam relay abuse.
// Env (never committed): NALORNA_NOTIFY_SECRET, BREVO_API_KEY,
// EMAIL_FROM.

const BOSS_EMAIL = "neetiranjankoch@gmail.com";
const PROJECTS = ["Website", "WordPress", "Logo", "UI Design"];
const TOPICS = ["After-launch help", "Report an issue", "Ask a question", "Update my website"];
const BUDGETS = ["$199 – $299", "$300 – $499", "$500 – $999", "$1,000+", "Not sure yet"];
const TIMELINES = ["As soon as possible", "Within 2 weeks", "Within a month", "Flexible"];

// Best-effort in-memory rate limits (per warm instance).
const hits = new Map<string, number[]>();
function limited(key: string, max: number): boolean {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < 3600_000);
  arr.push(now);
  hits.set(key, arr);
  return arr.length > max;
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
  if (limited(`ip:${ip}`, 10)) return NextResponse.json({ error: "rate limited" }, { status: 429 });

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

  const send = (payload: Record<string, unknown>) =>
    fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY as string, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

  const r = await send({
    sender: { email: process.env.EMAIL_FROM, name: "Nalorna" },
    to: [{ email: BOSS_EMAIL }],
    replyTo: { email, name },
    subject,
    textContent: text,
    htmlContent: html,
  });
  if (!r.ok) return NextResponse.json({ sent: false }, { status: 502 });

  // Client confirmation: Hire form only (Support unchanged).
  // Fixed template; only the greeting name is user-supplied and
  // it is dropped if it looks like a link/handle. Summary uses
  // enum-validated fields only; the free-text message is never
  // echoed, so this cannot be used to relay arbitrary content.
  let confirmation = false;
  if (source === "hire" && !limited(`rcpt:${email}`, 3)) {
    const greet = /https?:|www\.|@|<|>/.test(name) ? "there" : name.slice(0, 40);
    const summary = [
      `Project: ${projectTypes.join(" + ")}`,
      budget ? `Budget: ${budget}` : "",
      timeline ? `Timeline: ${timeline}` : "",
    ].filter(Boolean);
    const cText = `Hello ${greet},\n\nThank you for contacting Nalorna. We have received your project request.\n\n${summary.join("\n")}\n\nNeeti will review your request and reply to this email soon. If you need to add anything, just reply to this message.\n\nWarm regards,\nNeeti Koch\nNalorna — https://nalorna-cutie18.vercel.app`;
    const cHtml = `<p>Hello ${esc(greet)},</p><p>Thank you for contacting <b>Nalorna</b>. We have received your project request.</p><p>${summary.map(esc).join("<br>")}</p><p>Neeti will review your request and reply to this email soon. If you need to add anything, just reply to this message.</p><p>Warm regards,<br>Neeti Koch<br><a href="https://nalorna-cutie18.vercel.app">Nalorna</a></p>`;
    const cr = await send({
      sender: { email: process.env.EMAIL_FROM, name: "Nalorna" },
      to: [{ email }],
      replyTo: { email: BOSS_EMAIL, name: "Neeti Koch" },
      subject: "We received your request — Nalorna",
      textContent: cText,
      htmlContent: cHtml,
    }).catch(() => null);
    confirmation = !!cr && cr.ok;
  }
  return NextResponse.json({ sent: true, confirmation });
}
