import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main>
      <Hero />
      <section id="stories" className="flex min-h-[60vh] items-center justify-center px-6 text-center">
        <p className="font-display text-3xl text-cream/90">Every village has a story</p>
      </section>
    </main>
  );
}
