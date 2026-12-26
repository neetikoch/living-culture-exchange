"use client";

// Glass pulse placeholder shown while profile data loads, so no wrong
// name/avatar/numbers or Follow button flash before the real data arrives.
export default function ProfileSkeleton({ variant = "person" }: { variant?: "person" | "own" }) {
  const wrap = variant === "own"
    ? "liquid-glass neon-login flex w-full max-w-lg flex-col items-center bg-black/30 px-8 py-10 backdrop-blur-md backdrop-saturate-150"
    : "liquid-glass p-8 text-center";
  return (
    <div className={wrap} role="status" aria-label="Loading profile">
      <span className="skeleton mx-auto block h-28 w-28 rounded-full ring-2 ring-lantern/40" />
      <span className="skeleton mx-auto mt-6 block h-10 w-48 max-w-full rounded-full" />
      <span className="skeleton mx-auto mt-4 block h-4 w-32 rounded-full" />
      <div className="mx-auto mt-6 grid w-full max-w-md grid-cols-3 items-center gap-1.5 sm:gap-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="liquid-glass neon-card flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap !rounded-full px-2 py-2 sm:gap-2 sm:px-4">
            <span className="skeleton block h-4 w-4 shrink-0 rounded-full sm:h-5 sm:w-5" />
            <span className="skeleton block h-3 w-10 rounded-full sm:w-14" />
          </div>
        ))}
      </div>
      {variant === "person" && <span className="skeleton mx-auto mt-5 block h-11 w-36 rounded-full" />}
    </div>
  );
}
