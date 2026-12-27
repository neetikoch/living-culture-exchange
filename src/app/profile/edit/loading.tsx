export default function Loading() {
  return (
    <main className="flex min-h-screen flex-col items-center px-6 py-24 text-center" aria-label="Loading edit profile" aria-busy="true">
      <h1 className="gold-text font-display text-5xl">Edit Profile</h1>
      <div className="mt-10 flex w-full max-w-md flex-col gap-4">
        <div className="flex flex-col items-center gap-3">
          <span className="skeleton block h-28 w-28 rounded-full ring-2 ring-lantern/40" />
          <span className="skeleton block h-11 w-56 max-w-full rounded-full" />
        </div>
        {[64, 72].map((w, i) => (
          <div key={i}>
            <span className="skeleton mb-1 block h-3 rounded-full" style={{ width: w }} />
            <span className="skeleton block h-12 w-full rounded-2xl" />
          </div>
        ))}
        <span className="skeleton block h-11 w-44 rounded-full" />
        {[56, 64].map((w, i) => (
          <div key={i}>
            <span className="skeleton mb-1 block h-3 rounded-full" style={{ width: w }} />
            <span className="skeleton block h-12 w-full rounded-2xl" />
          </div>
        ))}
        <div>
          <span className="skeleton mb-1 block h-3 w-20 rounded-full" />
          <span className="skeleton block h-[104px] w-full rounded-2xl" />
        </div>
        <span className="skeleton block h-12 w-full rounded-full" />
      </div>
    </main>
  );
}
