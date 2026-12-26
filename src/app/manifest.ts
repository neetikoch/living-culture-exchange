import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Living Culture Exchange",
    short_name: "Culture Exchange",
    description: "Every village has a story. Read and share village culture stories.",
    start_url: "/",
    display: "standalone",
    background_color: "#04100b",
    theme_color: "#04100b",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
