import type { Metadata } from "next";
import PersonClient from "./PersonClient";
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
  return { title: "Storyteller", alternates: { canonical: `/people/${id}` } };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PersonClient id={id} />;
}
