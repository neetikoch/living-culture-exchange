import { text } from "@/lib/text";

// Step 1 shell only: colours, fonts, header, button style.
// Hero video comes in Step 2.
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="mb-4 text-[11px] uppercase tracking-[0.35em] text-glow">
        Step 1 — Shell
      </p>
      <h1 className="gold-text font-display text-5xl leading-tight md:text-7xl">
        {text.siteName}
      </h1>
      <p className="mt-5 max-w-md text-cream/75">{text.tagline}</p>
      <a href="#" className="btn-outline mt-10">
        {text.enter}
      </a>
      <p className="mt-16 text-[10px] uppercase tracking-[0.35em] text-cream/50">
        {text.scroll}
      </p>
    </main>
  );
}
