import Hero from "@/components/Hero";
import StoryCards from "@/components/StoryCards";
import HomeEvents from "@/components/HomeEvents";
import { fetchInitialStories } from "@/lib/seo";

export default async function Home() {
  const initial = await fetchInitialStories().catch(() => ({ posts: [], usernames: {} }));
  return (
    <main>
      <Hero />
      <section id="categories" className="mx-auto grid max-w-7xl gap-5 px-6 pb-28 md:grid-cols-4">
        {[
          ["Festival", "festival"], ["Food", "food"], ["Dress", "dress"], ["Tradition", "tradition"],
        ].map(([title, slug]) => (
          <a key={slug} href={`/${slug}`} className="liquid-glass neon-card group relative overflow-hidden">
            <img loading="lazy" decoding="async" src={`/posters/${slug}.jpg`} alt={title} className="h-64 w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5 font-display text-2xl text-cream">{title}</span>
          </a>
        ))}
      </section>

      <HomeEvents />

      <section className="mx-auto max-w-7xl px-6 pb-28">
        <h2 className="gold-text neon-heading mb-8 font-display text-4xl">Latest Stories</h2>
        <StoryCards limit={4} initialReal={initial.posts} initialUsernames={initial.usernames} />
      </section>
    </main>
  );
}
