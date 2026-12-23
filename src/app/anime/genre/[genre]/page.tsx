import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AnimeFinder, animeHref, AnimeResults, readAnimeQuery } from "@/components/anime-browse";
import { PageLoading } from "@/components/page-loading";
import { genres } from "@/lib/anilist";
import { animeGuides } from "@/lib/guides";
import { fromSlug, pageMeta, slug, snippet } from "@/lib/site";

type Props = PageProps<"/anime/genre/[genre]">;

export const generateStaticParams = () => genres.map((g) => ({ genre: slug(g) }));

async function read({ params, searchParams }: Props) {
  const genre = fromSlug(genres, (await params).genre);
  if (!genre) notFound();
  return { ...readAnimeQuery(await searchParams, genre), q: "" };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { genre, sort, page } = await read(props);
  return pageMeta({
    title: `Best ${genre} Anime to Watch${page > 1 ? `, Page ${page}` : ""}`,
    description: page > 1 ? `Page ${page} of our ${genre.toLowerCase()} anime list, with ratings, trailers and where to watch.` : snippet(`Popular ${genre.toLowerCase()} anime, with ratings and where to watch. ${animeGuides[genre]}`),
    // Other sort orders are the same shows, so they point at the main list
    path: animeHref({ q: "", genre, sort: "popular", page: sort === "popular" ? page : 1 }),
  });
}

export default function AnimeGenrePage(props: Props) {
  return (
    <main>
      <Suspense fallback={<PageLoading />}>
        <Browse {...props} />
      </Suspense>
    </main>
  );
}

async function Browse(props: Props) {
  const query = await read(props);
  return <div className="pt-24"><AnimeFinder query={query} /><AnimeResults query={query} /></div>;
}
