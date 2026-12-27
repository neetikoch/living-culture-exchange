// Skeleton only while the Events route loads — never an empty-text flash.
export default function EventsLoading() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 pb-28 pt-32" aria-label="Loading events" aria-busy="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/events-bg.webp" alt="" aria-hidden="true" className="fixed inset-0 -z-10 h-full w-full object-cover" />
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-black/60 via-[#04100b]/55 to-black/75" />
      <div className="liquid-glass mx-auto max-w-2xl px-6 py-10 backdrop-blur-md">
        <span className="skeleton mx-auto block h-3 w-40 rounded-full" />
        <span className="skeleton mx-auto mt-5 block h-14 w-56 rounded-2xl" />
        <span className="skeleton mx-auto mt-5 block h-4 w-3/4 rounded-full" />
        <span className="skeleton mx-auto mt-3 block h-4 w-1/2 rounded-full" />
      </div>
      <div className="mx-auto mt-14 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="liquid-glass overflow-hidden p-4 backdrop-blur-md">
            <span className="skeleton block h-40 w-full rounded-2xl" />
            <span className="skeleton mt-4 block h-5 w-3/4 rounded-full" />
            <span className="skeleton mt-3 block h-4 w-1/2 rounded-full" />
          </div>
        ))}
      </div>
    </main>
  );
}
