import PersonClient from "./PersonClient";
export const instant = false;
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PersonClient id={id} />;
}
