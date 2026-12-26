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
      <div className="mx-auto mt-6 flex w-full max-w-md flex-wrap items-center justify-center gap-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="liquid-glass neon-card flex items-center gap-2 !rounded-full px-4 py-2">
            <span className="skeleton block h-5 w-5 rounded-full" />
            <span className="skeleton block h-3 w-14 rounded-full" />
          </div>
        ))}
      </div>
      {variant === "person" && <span className="skeleton mx-auto mt-5 block h-11 w-36 rounded-full" />}
    </div>
  );
}
