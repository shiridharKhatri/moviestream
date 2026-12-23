import type { MetadataRoute } from "next";
import { animeRow, genres } from "@/lib/anilist";
import { shelfPath, shelves, type Shelf } from "@/lib/books";
import { bestMovies, movieGenres } from "@/lib/cinemeta";
import { absolute, slug } from "@/lib/site";

/**
 * Every list, plus the titles we recommend most. Other title pages are found
 * through links. There are no dates, because the APIs don't say when a title
 * changed and Google ignores dates it can't trust.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [movies, ...rows] = await Promise.all([bestMovies(), animeRow("trending"), animeRow("season"), animeRow("top"), animeRow("upcoming")]);
  const paths = [
    "/", "/movies", "/anime", "/anime?sort=score",
    ...(Object.keys(shelves) as Shelf[]).map(shelfPath),
    ...movieGenres.map((g) => `/movies/genre/${slug(g)}`),
    ...genres.map((g) => `/anime/genre/${slug(g)}`),
    "/how-we-pick",
    ...(movies.ok ? movies.data.map((m) => `/movies/${m.id}`) : []),
    ...rows.flatMap((r) => (r.ok ? r.data.map((a) => `/anime/${a.id}`) : [])),
  ];
  return [...new Set(paths)].map((p) => ({ url: absolute(p) }));
}
