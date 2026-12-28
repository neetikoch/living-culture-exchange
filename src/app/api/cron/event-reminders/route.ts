import { NextResponse } from "next/server";
import { createSign } from "crypto";

// Email reminder, day before an event (boss chose email over phone push).
// Vercel Cron hits this daily 03:00 UTC = 09:00 Asia/Dhaka (vercel.json).
// Needs env (never committed): CRON_SECRET, FIREBASE_SERVICE_ACCOUNT
// (JSON), and BREVO_API_KEY or RESEND_API_KEY + EMAIL_FROM.
// Until boss adds those in Vercel, this returns {configured:false}
// and sends nothing — no crash, no fake success.

function dhakaTomorrow(): string {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const d = new Date(`${today}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
const b64url = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");

async function googleToken(sa: any): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url({ alg: "RS256", typ: "JWT" })}.${b64url({
    iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })}`;
  const sig = createSign("RSA-SHA256").update(unsigned).sign(sa.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${sig}` }) });
  if (!res.ok) throw new Error("google auth failed");
  return (await res.json()).access_token;
}

function fields(doc: any): Record<string, any> {
  const out: Record<string, any> = { _id: String(doc.name || "").split("/").pop() };
  for (const [k, v] of Object.entries<any>(doc.fields || {}))
    out[k] = v.stringValue ?? v.booleanValue ?? v.integerValue ?? v.timestampValue ?? null;
  return out;
}

async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<boolean> {
  const from = process.env.EMAIL_FROM || "";
  if (process.env.BREVO_API_KEY) {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST", headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ sender: { email: from, name: "Living Culture Exchange" }, to: [{ email: to }], subject, textContent: text, htmlContent: html }) });
    return r.ok;
  }
  if (process.env.RESEND_API_KEY) {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: `Living Culture Exchange <${from}>`, to: [to], subject, text }) });
    return r.ok;
  }
  return false;
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const missing: string[] = [];
  if (!secret) missing.push("CRON_SECRET");
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) missing.push("FIREBASE_SERVICE_ACCOUNT");
  if (!process.env.BREVO_API_KEY && !process.env.RESEND_API_KEY) missing.push("BREVO_API_KEY or RESEND_API_KEY");
  if (!process.env.EMAIL_FROM) missing.push("EMAIL_FROM");
  if (missing.length) return NextResponse.json({ configured: false, missing, sent: 0 });

  try {
    const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!);
    const token = await googleToken(sa);
    const base = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents`;
    const H = { Authorization: `Bearer ${token}` };
    const list = async (col: string) => {
      const r = await fetch(`${base}/${col}?pageSize=300`, { headers: H });
      if (!r.ok) throw new Error(`firestore ${col} ${r.status}`);
      return ((await r.json()).documents || []).map(fields);
    };
    const tomorrow = dhakaTomorrow();
    const [events, interests, emails] = await Promise.all([
      list("events"), list("eventInterests"), list("reminderEmails")]);
    const emailByUid = new Map(emails.map((e: any) => [e.uid, e.email]));
    let sent = 0, skipped = 0;
    for (const e of events.filter((x: any) => x.date === tomorrow)) {
      for (const i of interests.filter((x: any) => x.eventId === e._id)) {
        const to = emailByUid.get(i.uid) as string | undefined;
        if (!to) { skipped++; continue; }
        // Dedupe: create log doc first; 409 = already emailed.
        const logId = `${i.uid}_${e._id}`.slice(0, 200);
        const log = await fetch(`${base}/emailReminders?documentId=${encodeURIComponent(logId)}`, {
          method: "POST", headers: { ...H, "Content-Type": "application/json" },
          body: JSON.stringify({ fields: {
            uid: { stringValue: i.uid }, eventId: { stringValue: e._id },
            sentAt: { timestampValue: new Date().toISOString() } } }) });
        if (log.status === 409) { skipped++; continue; }
        if (!log.ok) { skipped++; continue; }
        const when = `${e.date}${e.startTime ? ` at ${e.startTime}` : ""}`;
        const where = [e.place, e.village, e.district].filter(Boolean).join(", ");
        const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
        const html = `<div style="font-family:Georgia,serif;background:#04100b;padding:32px 16px"><div style="max-width:520px;margin:auto;background:#0a241a;border:1px solid #d4af5f;border-radius:20px;padding:32px;text-align:center;color:#f7f1e3"><img src="https://living-culture-exchange.vercel.app/logo.png" alt="Living Culture Exchange" width="96" height="96" style="border-radius:50%"><h1 style="font-size:24px;margin:16px 0 8px">Living Culture Exchange</h1><p style="color:#34d9a5">Event Reminder</p><h2 style="font-size:20px">${esc(e.title)} is tomorrow</h2><p>${esc(when)}${where ? `<br>${esc(where)}` : ""}</p><a href="https://living-culture-exchange.vercel.app/events" style="display:inline-block;background:#34d9a5;color:#04100b;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">See Event</a></div></div>`;
        const ok = await sendEmail(to, `Reminder: ${e.title} is tomorrow`,
          `Hello,\n\nYou marked Interested in "${e.title}".\nIt is tomorrow, ${when}${where ? `, at ${where}` : ""}.\n\nSee it here: https://living-culture-exchange.vercel.app/events\n\n— Living Culture Exchange`, html);
        if (ok) sent++; else skipped++;
      }
    }
    // Step 7: auto-delete events two days after they end (one day in Past Events first).
    const cutoffD = new Date(`${tomorrow}T12:00:00Z`); cutoffD.setUTCDate(cutoffD.getUTCDate() - 3);
    const cutoff = cutoffD.toISOString().slice(0, 10);
    let deleted = 0;
    for (const e of events.filter((x: any) => { const last = x.endDate && x.endDate > x.date ? x.endDate : x.date; return last && last <= cutoff; })) {
      for (const i of interests.filter((x: any) => x.eventId === e._id))
        await fetch(`${base}/eventInterests/${encodeURIComponent(i._id)}`, { method: "DELETE", headers: H });
      const r = await fetch(`${base}/events/${encodeURIComponent(e._id)}`, { method: "DELETE", headers: H });
      if (r.ok) deleted++;
    }
    return NextResponse.json({ configured: true, tomorrow, sent, skipped, deleted });
  } catch (err: any) {
    return NextResponse.json({ configured: true, error: String(err?.message || err), sent: 0 }, { status: 500 });
  }
}
