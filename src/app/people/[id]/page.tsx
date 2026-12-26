import type { Metadata } from "next";
import PersonClient from "./PersonClient";
import { notFound } from "next/navigation";
import { fetchAllProfilesSeo } from "@/lib/seo";
export const instant = false;
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const profiles = await fetchAllProfilesSeo();
    const p = profiles.find((x) => x.id === id);
    if (p?.name) {
      return {
        title: p.username ? `${p.name} (@${p.username})` : p.name,
        description: `Village culture stories by ${p.name} on Living Culture Exchange.`,
        alternates: { canonical: `/people/${id}` },
      };
    }
  } catch {}
  return { title: "Profile not found", robots: { index: false, follow: false } };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Real 404 for unknown profiles (no soft-404 for Google). If the
  // profile list itself could not be read, fail open instead.
  const profiles = await fetchAllProfilesSeo().catch(() => []);
  if (profiles.length > 0 && !profiles.some((x) => x.id === id)) notFound();
  return <PersonClient id={id} />;
}
