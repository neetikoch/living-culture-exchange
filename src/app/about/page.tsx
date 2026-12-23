import PageVideo from "@/components/PageVideo";
export default function AboutPage() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-36 text-center">
      <PageVideo name="about" />
      <h1 className="gold-text font-display text-6xl">About</h1>
      <p className="mt-8 leading-relaxed text-cream/85">
        Living Culture Exchange is a place where anyone can share the culture of their own
        village — its festivals, food, dress and traditions — and read the stories of others.
      </p>
      <p className="mt-4 leading-relaxed text-cream/75">Every village has a story. This is where they meet.</p>
    </main>
  );
}
