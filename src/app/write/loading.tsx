export default function Loading() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32" aria-label="Loading write form" aria-busy="true">
      <h1 className="gold-text text-center font-display text-5xl">Write Your Story</h1>
      <div className="liquid-glass mt-10 flex flex-col gap-4 p-6">
        <span className="skeleton block h-3 w-24 rounded-full" />
        <span className="skeleton block h-12 w-full rounded-2xl" />
        <div className="grid gap-4 md:grid-cols-2">
          <span className="skeleton block h-12 w-full rounded-2xl" />
          <span className="skeleton block h-12 w-full rounded-2xl" />
        </div>
        <span className="skeleton block h-11 w-44 rounded-full" />
        <span className="skeleton block h-44 w-full rounded-2xl" />
        <span className="skeleton block h-32 w-full rounded-2xl" />
        <span className="skeleton block h-12 w-full rounded-full" />
      </div>
    </main>
  );
}
