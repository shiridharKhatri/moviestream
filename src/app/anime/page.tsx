import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AnimeFinder, animeHref, AnimeResults, readAnimeQuery } from "@/components/anime-browse";
import { AnimeRail } from "@/components/anime-rail";
import { JsonLd } from "@/components/json-ld";
import { Lead } from "@/components/lead";
import { outline, solid } from "@/components/movie-panel";
import { PageLoading } from "@/components/page-loading";
import { PlayButton } from "@/components/play-button";
import { Trouble } from "@/components/trouble";
import { animeRow, facts } from "@/lib/anilist";
import type { Params } from "@/lib/params";
import { animeTrailer } from "@/lib/playable";
import { listSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

const titles = {
  popular: "Most Popular Anime of All Time",
  score: "Top Rated Anime of All Time",
  new: "Newest Anime Out Now",
};

export async function generateMetadata({ searchParams }: PageProps<"/anime">): Promise<Metadata> {
  const query = readAnimeQuery(await searchParams);
  const { q, genre, sort, page } = query;
  const front = sort === "popular" && page === 1;
  return pageMeta({
    title: q ? `Anime matching “${q}”` : front ? "Best Anime to Watch Right Now" : titles[sort] + (page > 1 ? `, Page ${page}` : ""),
    description: front || q
      ? "The best anime to watch right now: what's trending, this season's shows and the top rated series, with trailers and official places to stream them."
      : `${titles[sort]}, from AniList scores and popularity. See ratings, episode counts, trailers and where to watch each one.`,
    path: animeHref(query),
    index: !q && (!genre || front),
  });
}

export default function AnimePage({ searchParams }: PageProps<"/anime">) {
  return (
    <main>
      <Suspense fallback={<PageLoading />}>
        <Browse searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Browse({ searchParams }: { searchParams: Promise<Params> }) {
  const query = readAnimeQuery(await searchParams);
  const browsing = query.q || query.genre || query.sort !== "popular" || query.page > 1;
  const finder = <AnimeFinder query={query} />;
  if (browsing) return <div className="pt-24">{finder}<AnimeResults query={query} /></div>;

  const res = await animeRow("trending");
  if (!res.ok) return <div className="pt-24">{finder}<Trouble reason={res.reason} source="AniList" retry="/anime" /></div>;
  const lead = res.data.find((a) => a.banner && a.blurb) ?? res.data[0];
  return (
    <>
      <JsonLd data={listSchema("Trending anime", res.data.map((a) => ({ path: `/anime/${a.id}` })))} />
      {lead && (
        <Lead image={lead.banner ?? lead.cover}>
          <h1 className="mb-4 text-xl font-semibold">The best anime to watch right now</h1>
          <h2 className="line-clamp-3 max-w-[18ch] text-[clamp(2.3rem,5.6vw,4.8rem)] leading-[1.02] font-extrabold tracking-tight text-balance">{lead.title}</h2>
          <p className="mt-4 font-semibold">{lead.score && <span className="text-sun">{lead.score}% on AniList. </span>}{facts(lead)}</p>
          <p className="mt-3 line-clamp-3 max-w-[56ch] text-lg leading-relaxed">{lead.blurb}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/anime/${lead.id}`} className={solid}>Where to watch</Link>
            {lead.trailer && <PlayButton item={animeTrailer({ ...lead, trailer: lead.trailer })} className={outline}>Play trailer</PlayButton>}
          </div>
        </Lead>
      )}
      {finder}
      <div className="pt-10">
        <AnimeRail title="Trending now" row="trending" />
        <AnimeRail title="This season" row="season" />
        <AnimeRail title="Top rated series" row="top" href="/anime?sort=score" />
        <AnimeRail title="Coming up" row="upcoming" />
      </div>
    </>
  );
}
