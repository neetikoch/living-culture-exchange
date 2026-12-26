import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Stories",
  description: "Read village culture stories from everyone — festival, food, dress and tradition.",
  alternates: { canonical: "/stories" },
};
export default function StoriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
