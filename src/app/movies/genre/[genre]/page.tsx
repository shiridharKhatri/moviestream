import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MovieBrowse, moviesPath } from "@/components/movie-browse";
import { movieGenres } from "@/lib/cinemeta";
import { movieGuides } from "@/lib/guides";
import { fromSlug, pageMeta, slug, snippet } from "@/lib/site";

type Props = PageProps<"/movies/genre/[genre]">;

export const generateStaticParams = () => movieGenres.map((g) => ({ genre: slug(g) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const genre = fromSlug(movieGenres, (await params).genre);
  if (!genre) notFound();
  return pageMeta({
    title: `Best ${genre} Movies, Ranked by Rating`,
    description: snippet(`The best ${genre.toLowerCase()} movies, ranked by IMDb rating. ${movieGuides[genre]}`),
    path: moviesPath(genre),
  });
}

/** Every genre is built ahead of time, so there is nothing to wait for or stream. */
export const instant = false;

export default async function MovieGenrePage({ params }: Props) {
  const genre = fromSlug(movieGenres, (await params).genre);
  if (!genre) notFound();
  return <main><MovieBrowse genre={genre} /></main>;
}
