// Server-side SEO helpers (item 6): read public Firestore data over REST so
// metadata/sitemap work without login. Everything fails soft to defaults.
export const SITE_URL = "https://living-culture-exchange.vercel.app";
export const SITE_NAME = "Living Culture Exchange";
export const SITE_DESC =
  "Stories of village culture, told by the people who live them. Read and share festival, food, dress and tradition stories from villages everywhere.";
export const OG_IMAGE = "/og.jpg";

const FS = "https://firestore.googleapis.com/v1/projects/living-culture-exchange/databases/(default)/documents";

type FsValue = Record<string, any>;
function parseFields(fields: Record<string, FsValue> | undefined): Record<string, any> {
  const out: Record<string, any> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    if ("stringValue" in v) out[k] = v.stringValue;
    else if ("booleanValue" in v) out[k] = v.booleanValue;
    else if ("integerValue" in v) out[k] = Number(v.integerValue);
    else if ("doubleValue" in v) out[k] = v.doubleValue;
    else if ("timestampValue" in v) out[k] = v.timestampValue;
    else if ("nullValue" in v) out[k] = null;
    else if ("arrayValue" in v) out[k] = (v.arrayValue.values || []).map((x: any) => x.stringValue ?? x.integerValue ?? "");
  }
  return out;
}

export type SeoPost = {
  id: string; title: string; body: string; image: string; author: string;
  authorId?: string; authorPhoto?: string;
  village: string; district: string; category: string;
  hidden?: boolean; deleted?: boolean; createdAt?: string; updateTime?: string;
};

async function fsGet(path: string): Promise<any | null> {
  try {
    const res = await fetch(`${FS}/${path}`, { next: { revalidate: 15 } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchPostSeo(id: string): Promise<SeoPost | null> {
  const doc = await fsGet(`posts/${encodeURIComponent(id)}`);
  if (!doc?.fields) return null;
  const p = parseFields(doc.fields);
  return { id, updateTime: doc.updateTime, ...p } as SeoPost;
}

export async function fetchAllPostsSeo(): Promise<SeoPost[]> {
  const data = await fsGet("posts?pageSize=300");
  if (!data?.documents) return [];
  return data.documents.map((d: any) => ({
    id: String(d.name).split("/").pop(),
    updateTime: d.updateTime,
    ...parseFields(d.fields),
  }));
}

export async function fetchAllProfilesSeo(): Promise<{ id: string; name?: string; username?: string; updateTime?: string }[]> {
  const data = await fsGet("profiles?pageSize=300");
  if (!data?.documents) return [];
  return data.documents.map((d: any) => ({
    id: String(d.name).split("/").pop(),
    updateTime: d.updateTime,
    ...parseFields(d.fields),
  }));
}

export function excerpt(text: string, max = 160): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

// Initial story list rendered on the server (full-check fix 2026-12-26):
// cards show real stories immediately instead of skeletons, and the
// author/category never flip-flops while Firestore loads in the browser.
export async function fetchInitialStories(): Promise<{ posts: SeoPost[]; usernames: Record<string, string> }> {
  const [posts, profiles] = await Promise.all([fetchAllPostsSeo(), fetchAllProfilesSeo()]);
  const usernames: Record<string, string> = {};
  profiles.forEach((pr) => { if (pr.username) usernames[pr.id] = pr.username; });
  const visible = posts
    .filter((x) => !x.hidden && !x.deleted && x.title)
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
    .slice(0, 12); // first paint only; client refresh loads all 100 for filters
  return { posts: visible, usernames };
}

async function fsQuery(collection: string, field: string, value: string) {
  try {
    const res = await fetch(`${FS}:runQuery`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: collection }], where: { fieldFilter: { field: { fieldPath: field }, op: "EQUAL", value: { stringValue: value } } }, limit: 500 } }), next: { revalidate: 15 } });
    if (!res.ok) return null;
    const rows = await res.json();
    return rows.filter((r: any) => r.document).map((r: any) => ({ id: String(r.document.name).split("/").pop(), ...parseFields(r.document.fields) }));
  } catch { return null; }
}

export async function fetchCommentsSeo(postId: string) {
  const docs = await fsQuery("comments", "postId", postId);
  if (!docs) return null;
  return docs
    .sort((a: any, b: any) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")))
    .map((c: any) => ({ ...c, photo: typeof c.photo === "string" && (c.photo.startsWith("http") || c.photo.length < 30000) ? c.photo : "" }));
}

export async function fetchStoryExtras(postId: string, authorId?: string) {
  const [profile, loves, comments] = await Promise.all([
    authorId ? fsGet(`profiles/${encodeURIComponent(authorId)}`) : Promise.resolve(null),
    fsQuery("loves", "postId", postId),
    fetchCommentsSeo(postId),
  ]);
  const pf = profile?.fields ? parseFields(profile.fields) : {};
  const loveCount = (loves || []).length;
  return { authorPhoto: pf.photo || pf.profilePhoto || "", loveCount, comments };
}
