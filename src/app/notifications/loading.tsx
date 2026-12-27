export default function Loading() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32" aria-label="Loading notifications" aria-busy="true">
      <h1 className="gold-text text-center font-display text-6xl">Notifications</h1>
      <div className="mt-12 grid gap-4">
        {[1,2,3].map((i) => (
          <div key={i} className="liquid-glass flex items-center gap-4 p-5">
            <span className="skeleton block h-11 w-11 shrink-0 rounded-full" />
            <span className="skeleton block h-4 w-2/3 rounded-full" />
          </div>
        ))}
      </div>
    </main>
  );
}
