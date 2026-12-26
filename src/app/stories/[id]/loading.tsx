export default function Loading() {
  return (
    <main className="relative mx-auto w-full max-w-3xl animate-pulse px-4 pb-40 pt-24">
      <div className="liquid-glass overflow-hidden bg-black/45 p-6 backdrop-blur-[20px]">
        <div className="h-10 w-3/4 rounded bg-white/15" />
        <div className="mt-4 h-4 w-40 rounded bg-white/10" />
        <div className="mt-8 aspect-[16/9] w-full rounded-3xl bg-white/10" />
        <div className="mt-8 space-y-3">
          {[0,1,2,3,4].map((i) => <div key={i} className="h-4 rounded bg-white/10" style={{ width: `${92 - i * 9}%` }} />)}
        </div>
        <div className="mt-8 flex gap-3">
          {[0,1,2].map((i) => <div key={i} className="h-11 w-32 rounded-full bg-white/10" />)}
        </div>
      </div>
      <div className="liquid-glass mt-6 bg-black/30 p-6">
        <div className="h-8 w-48 rounded bg-white/15" />
        {[0,1,2].map((i) => (
          <div key={i} className="liquid-glass mt-4 flex gap-3 bg-black/30 p-4">
            <div className="h-11 w-11 shrink-0 rounded-full bg-white/15" />
            <div className="flex-1 space-y-2"><div className="h-3 w-24 rounded bg-white/20" /><div className="h-3 w-3/4 rounded bg-white/10" /></div>
          </div>
        ))}
      </div>
    </main>
  );
}
