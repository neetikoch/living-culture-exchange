export default function Loading() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center" aria-label="Loading profile" aria-busy="true">
      <div className="liquid-glass neon-login flex w-full max-w-lg flex-col items-center bg-black/30 px-8 py-10 backdrop-blur-md">
        <span className="skeleton block h-28 w-28 rounded-full ring-2 ring-lantern/40" />
        <span className="skeleton mt-6 block h-10 w-48 max-w-full rounded-full" />
        <span className="skeleton mt-4 block h-4 w-32 rounded-full" />
        <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-2">
          {[1,2,3].map((i) => <span key={i} className="skeleton block h-11 rounded-full" />)}
        </div>
        <span className="skeleton mt-8 block h-11 w-56 max-w-full rounded-full" />
      </div>
    </main>
  );
}
