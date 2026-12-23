import { sampleStories } from "@/lib/stories";
import PageVideo from "@/components/PageVideo";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return sampleStories.map((s) => ({ id: s.id }));
}

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const story = sampleStories.find((s) => s.id === id);
  if (!story) notFound();
  return (
    <main className="relative min-h-screen px-6 pb-28 pt-28">
      <PageVideo name="stories" />
      <article className="liquid-glass relative mx-auto max-w-3xl overflow-hidden">
        <img src={story.image} alt={story.title} className="h-72 w-full object-cover" />
        <div className="p-6 md:p-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-glow">{story.category} · {story.village}, {story.district}</p>
          <h1 className="gold-text neon-heading mt-3 font-display text-4xl leading-tight md:text-5xl">{story.title}</h1>
          <p className="mt-3 text-sm text-lantern">by {story.author}</p>
          <p className="mt-6 text-lg leading-relaxed text-cream/85">{story.excerpt}</p>
          <a href="/stories" className="btn-outline neon-login mt-10 inline-block">Back to Stories</a>
        </div>
      </article>
    </main>
  );
}
