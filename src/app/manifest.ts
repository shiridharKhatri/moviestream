import type { MetadataRoute } from "next";
import { NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${NAME}: what to watch and read next`,
    short_name: NAME,
    description: "The best movies, anime and books, picked for how you feel.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f1014",
    theme_color: "#0f1014",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
