"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import PageVideo from "@/components/PageVideo";
import StoryCards from "@/components/StoryCards";

const categories = ["All", "Festival", "Food", "Dress", "Tradition"];

function StoriesInner({ initialReal, initialUsernames }: { initialReal?: any[]; initialUsernames?: Record<string, string> }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const categoryParam = params.get("category") || "All";
  const category = categories.includes(categoryParam) ? categoryParam : "All";
  const village = params.get("village") || "";
  const district = params.get("district") || "";
  const qParam = params.get("q") || "";

  const [query, setQuery] = useState(qParam);
  const [debounced, setDebounced] = useState(qParam);
  const [villages, setVillages] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const lastWrittenQ = useRef(qParam);

  // Back/forward or a shared link changed ?q= outside typing: follow the URL.
  useEffect(() => {
    if (qParam !== lastWrittenQ.current) {
      lastWrittenQ.current = qParam;
      setQuery(qParam);
      setDebounced(qParam);
    }
  }, [qParam]);

  useEffect(() => { const t = setTimeout(() => setDebounced(query), 300); return () => clearTimeout(t); }, [query]);

  const buildUrl = useCallback((next: { q?: string; category?: string; village?: string; district?: string }) => {
    const merged = {
      q: next.q !== undefined ? next.q : qParam,
      category: next.category !== undefined ? next.category : category,
      village: next.village !== undefined ? next.village : village,
      district: next.district !== undefined ? next.district : district,
    };
    const sp = new URLSearchParams();
    if (merged.q.trim()) sp.set("q", merged.q.trim());
    if (merged.category && merged.category !== "All") sp.set("category", merged.category);
    if (merged.village) sp.set("village", merged.village);
    if (merged.district) sp.set("district", merged.district);
    const qs = sp.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }, [pathname, qParam, category, village, district]);

  // Typing updates the URL in place (replace); picking a filter pushes, so Back steps back through filters.
  const clearing = useRef(false);
  useEffect(() => {
    if (clearing.current) {
      // Clear filters just ran: do not let the typing effect rebuild the
      // URL with the old category/village/district still in the params.
      if (!qParam && category === "All" && !village && !district) clearing.current = false;
      return;
    }
    if (debounced === qParam) return;
    lastWrittenQ.current = debounced;
    router.replace(buildUrl({ q: debounced }), { scroll: false });
  }, [debounced, qParam, buildUrl, router]);

  const pick = (next: { category?: string; village?: string; district?: string }) =>
    router.push(buildUrl({ q: debounced, ...next }), { scroll: false });

  const filtering = Boolean(debounced.trim() || category !== "All" || village || district);
  const clearFilters = () => {
    clearing.current = true;
    lastWrittenQ.current = "";
    setQuery("");
    setDebounced("");
    router.replace(pathname, { scroll: false });
  };

  const onOptions = useCallback((v: string[], d: string[]) => { setVillages(v); setDistricts(d); }, []);
  const selectClass = "liquid-glass px-4 py-2 text-cream outline-none [color-scheme:dark] focus:border-glow";

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 pb-24 pt-32">
      <PageVideo name="stories" />
      <h1 className="gold-text text-center font-display text-6xl">Stories</h1>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-2 px-1 py-2 sm:gap-3">
        {categories.map((c) => (
          <button key={c} onClick={() => pick({ category: c })}
            className={`btn-outline shrink-0 whitespace-nowrap px-3 py-2 text-[11px] sm:px-5 sm:text-sm ${category === c ? "category-active" : "opacity-70"}`}>
            {c}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <div className="relative w-full max-w-sm">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-glow"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search stories, village or district..."
            className="liquid-glass w-full py-2 pl-12 pr-4 outline-none placeholder:text-cream/50 focus:border-glow" />
        </div>
        <select aria-label="Village" value={village} onChange={(e) => pick({ village: e.target.value })} className={selectClass}>
          <option value="">All villages</option>
          {villages.map((v) => <option key={v} value={v}>{v}</option>)}
          {village && !villages.includes(village) && <option value={village}>{village}</option>}
        </select>
        <select aria-label="District" value={district} onChange={(e) => pick({ district: e.target.value })} className={selectClass}>
          <option value="">All districts</option>
          {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          {district && !districts.includes(district) && <option value={district}>{district}</option>}
        </select>
        {filtering && (
          <button type="button" onClick={clearFilters} className="btn-outline neon-login shrink-0 whitespace-nowrap px-5 py-2">
            Clear filters
          </button>
        )}
      </div>
      <div className="mt-10">
        <StoryCards category={category} query={debounced} village={village} district={district}
          filtering={filtering} onClearFilters={clearFilters} onOptions={onOptions} initialReal={initialReal} initialUsernames={initialUsernames} />
      </div>
    </main>
  );
}

export default function StoriesClient({ initialReal, initialUsernames }: { initialReal?: any[]; initialUsernames?: Record<string, string> }) {
  return (
    <Suspense fallback={<main className="mx-auto min-h-screen max-w-7xl px-6 pb-24 pt-32"><h1 className="gold-text text-center font-display text-6xl">Stories</h1></main>}>
      <StoriesInner initialReal={initialReal} initialUsernames={initialUsernames} />
    </Suspense>
  );
}
