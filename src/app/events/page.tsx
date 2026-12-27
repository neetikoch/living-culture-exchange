import type { Metadata } from "next";
import EventsClient from "./EventsClient";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Village events and programmes announced before they happen — date, time and place in advance, on Living Culture Exchange.",
  alternates: { canonical: "/events" },
  openGraph: {
    type: "website",
    title: "Events · Living Culture Exchange",
    description:
      "Village programmes announced before they happen, so everyone knows in advance.",
    url: "/events",
    images: [{ url: "/events-bg.webp", width: 1600, height: 760, alt: "Village festival at evening" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Events · Living Culture Exchange",
    description:
      "Village programmes announced before they happen, so everyone knows in advance.",
    images: ["/events-bg.webp"],
  },
};

export default function EventsPage() {
  return <EventsClient />;
}
