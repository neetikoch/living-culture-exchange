import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Find People",
  description: "Find storytellers by name, village or district on Living Culture Exchange.",
  alternates: { canonical: "/people" },
};
export default function PeopleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
