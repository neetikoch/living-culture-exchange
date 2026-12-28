import EventClient from "./EventClient";
export const instant = false;
export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EventClient id={id} />;
}
