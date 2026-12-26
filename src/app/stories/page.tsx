import { Suspense } from "react";
import StoriesClient from "./StoriesClient";
import { fetchInitialStories } from "@/lib/seo";

export default async function StoriesPage() {
  const initial = await fetchInitialStories().catch(() => ({ posts: [], usernames: {} }));
  return (
    <Suspense fallback={<main className="mx-auto min-h-screen max-w-7xl px-6 pb-24 pt-32"><h1 className="gold-text text-center font-display text-6xl">Stories</h1></main>}>
      <StoriesClient initialReal={initial.posts} initialUsernames={initial.usernames} />
    </Suspense>
  );
}
