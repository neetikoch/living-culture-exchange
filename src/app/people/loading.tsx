export default function Loading() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 pb-24 pt-32" aria-label="Loading people" aria-busy="true">
      <h1 className="gold-text text-center font-display text-6xl">Find People</h1>
      <span className="skeleton mt-10 block h-[58px] w-full rounded-2xl" />
      <span className="skeleton mb-5 mt-12 block h-3 w-36 rounded-full" />
      <div className="grid gap-4 md:grid-cols-3">
        {[1,2,3].map((i) => (
          <div key={i} className="liquid-glass p-6 text-center">
            <span className="skeleton mx-auto block h-16 w-16 rounded-full" />
            <span className="skeleton mx-auto mt-4 block h-4 w-28 rounded-full" />
            <span className="skeleton mx-auto mt-3 block h-3 w-20 rounded-full" />
            <span className="skeleton mx-auto mt-3 block h-3 w-14 rounded-full" />
          </div>
        ))}
      </div>
    </main>
  );
}
