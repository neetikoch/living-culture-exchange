import PageVideo from "@/components/PageVideo";
import StoryCards from "@/components/StoryCards";
import { notFound } from "next/navigation";
import { fetchInitialStories } from "@/lib/seo";

const pages: Record<string, { title: string; video: string; line: string }> = {
  festival: { title: "Festival", video: "festival", line: "Celebrations that bring a village together." },
  food: { title: "Food", video: "food", line: "Recipes passed down through generations." },
  dress: { title: "Dress", video: "dress", line: "Clothes that carry identity and pride." },
  tradition: { title: "Tradition", video: "tradition", line: "Customs kept alive by memory and love." },
  stories: { title: "Stories", video: "stories", line: "Read village stories from everyone." },
  people: { title: "Find People", video: "people", line: "Find storytellers by name, village or district." },
  about: { title: "About", video: "about", line: "A living exchange of village culture." },
  login: { title: "Login", video: "login", line: "Sign in with Gmail to share your story." },
  write: { title: "Write Your Story", video: "write", line: "Tell the story of your village." },
  profile: { title: "Profile", video: "profile", line: "Your stories, all in one place." },
};

export function generateStaticParams() { return Object.keys(pages).map((category) => ({ category })); }

import type { Metadata } from "next";
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const page = pages[category];
  if (!page) return { title: "Not Found", robots: { index: false, follow: false } };
  const noindex = ["login", "write", "profile"].includes(category);
  return {
    title: `${page.title} Stories`,
    description: `${page.line} Read and share ${page.title.toLowerCase()} stories from villages on Living Culture Exchange.`,
    alternates: { canonical: `/${category}` },
    openGraph: { title: `${page.title} Stories`, description: page.line, url: `/${category}`, images: [{ url: `/posters/${page.video}.jpg`, alt: page.title }] },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const page = pages[category];
  if (!page) notFound();
  const initial = await fetchInitialStories().catch(() => ({ posts: [], usernames: {} }));
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 pb-24 pt-32 text-center">
      <PageVideo name={page.video} />
      <h1 className="gold-text font-display text-6xl">{page.title}</h1>
      <p className="mx-auto mt-5 max-w-md text-cream/85">{page.line}</p>
      <div className="mt-14 text-left"><StoryCards category={page.title} initialReal={initial.posts} initialUsernames={initial.usernames} /></div>
      <div className="liquid-glass mx-auto mt-12 max-w-xl bg-black/30 p-8 backdrop-blur-md"><p className="font-display text-2xl">Your village has a {page.title.toLowerCase()} story too</p><p className="mt-2 text-cream/80">Share it with everyone and keep your culture alive.</p><a href="/write" className="btn-outline neon-login mt-6 inline-block bg-black/40">Write Your Story</a></div>
      <a href="/" className="btn-outline mt-10 inline-block bg-black/30">Back Home</a>
    </main>
  );
}
