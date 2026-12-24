import StoryClient from "./StoryClient";
export const instant = false;
export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StoryClient id={id} />;
}
