import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { Crumbs } from "@/components/crumbs";
import { ArrowUpRight } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { Lead } from "@/components/lead";
import { moviesPath } from "@/components/movie-browse";
import { outline, solid, TitleArt } from "@/components/movie-panel";
import { PageLoading } from "@/components/page-loading";
import { Picture } from "@/components/picture";
import { PlayButton } from "@/components/play-button";
import { PosterCard } from "@/components/poster-card";
import { Rail } from "@/components/rail";
import { Stage } from "@/components/stage";
import { Trouble } from "@/components/trouble";
import { bestMovies, movieDetail, movieFacts, movieGenres, todaysPicks } from "@/lib/cinemeta";
import { moviePick } from "@/lib/picks";
import { movieTrailer } from "@/lib/playable";
import { movieSchema } from "@/lib/schema";
import { pageMeta, shareArt, snippet, titled } from "@/lib/site";

/** Today's picks are ready at build time. The rest render on first visit. */
export async function generateStaticParams() {
  const picks = await todaysPicks(4);
  return picks.length ? picks.map(({ id }) => ({ id })) : [{ id: "tt0816692" }];
}

export async function generateMetadata({ params }: PageProps<"/movies/[id]">): Promise<Metadata> {
  const res = await movieDetail((await params).id);
  if (!res.ok) {
    if (res.reason === "missing") notFound();
    return { title: "Movie" };
  }
  const m = res.data;
  return pageMeta({
    title: titled(`${m.title}${m.year ? ` (${m.year})` : ""}`, "Trailer, Cast & Rating"),
    description: snippet(`${m.rating ? `Rated ${m.rating} on IMDb. ` : ""}${m.blurb}`),
    path: `/movies/${m.id}`,
    image: { url: shareArt(m.backdrop), alt: m.title },
    type: "video.movie",
  });
}

export default function Page({ params }: PageProps<"/movies/[id]">) {
  return (
    <main>
      <Suspense fallback={<PageLoading />}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await movieDetail(id);
  if (!res.ok) {
    if (res.reason === "missing") notFound();
    return <div className="pt-24"><Trouble reason={res.reason} source="The movie database" retry={`/movies/${id}`} /></div>;
  }
  const m = res.data;
  const genre = m.genres.find((g) => movieGenres.includes(g)) ?? "";
  const like = await bestMovies(genre);
  const more = like.ok ? like.data.filter((x) => x.id !== m.id).slice(0, 14) : [];
  const rank = like.ok && genre ? like.data.findIndex((x) => x.id === m.id) + 1 : 0;
  const trail = [
    { name: "Movies", path: "/movies" },
    ...(genre ? [{ name: genre, path: moviesPath(genre) }] : []),
    { name: m.title, path: `/movies/${m.id}` },
  ];
  const facts = [
    ["Directed by", m.director],
    ["Starring", m.cast.join(", ")],
    ["Awards", m.awards],
  ].filter((f): f is [string, string] => !!f[1]);
  return (
    <article>
      <JsonLd data={movieSchema(m)} />
      <Lead image={m.backdrop}><TitleArt movie={m} as="h1" /></Lead>
      <Stage className="mx-auto grid max-w-[84rem] gap-x-16 gap-y-10 px-4 pt-6 pb-20 sm:px-6 md:grid-cols-[18rem_1fr]">
        <ViewTransition name={`art-${m.id}`} share="morph" default="none">
          <div className="relative aspect-[2/3] w-44 overflow-hidden rounded-2xl bg-card md:w-full">
            <Picture src={m.poster} alt={`${m.title} poster`} sizes="(max-width: 768px) 180px, 300px" eager fallback={m.title} />
          </div>
        </ViewTransition>
        <div>
          <Crumbs trail={trail} className="mb-5" />
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-lg font-semibold">
            {m.rating && <span className="text-sun">{m.rating} on IMDb</span>}
            {movieFacts(m).map((f) => <span key={f}>{f}</span>)}
          </p>
          <p className="mt-5 max-w-[34ch] text-[clamp(1.4rem,2.6vw,2.1rem)] leading-[1.3] font-medium text-pretty">{m.blurb || "No description yet."}</p>
          {genre && (
            <p className="mt-5 text-lg text-mist">
              {rank > 0 ? `Number ${rank} in our list of ` : "Like this? See "}
              <Link href={moviesPath(genre)} className="font-semibold text-white underline underline-offset-4 hover:text-sun">the best {genre.toLowerCase()} movies</Link>.
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            {m.trailer && <PlayButton item={movieTrailer({ ...m, trailer: m.trailer })} className={solid}>Play trailer</PlayButton>}
            <a href={`https://www.justwatch.com/us/search?q=${encodeURIComponent(m.title)}`} target="_blank" rel="noopener noreferrer" className={`${outline} grid-flow-col gap-2`}>
              Where to watch <ArrowUpRight />
            </a>
          </div>
          <dl data-rise-group className="mt-12 grid gap-8 sm:grid-cols-3">
            {facts.map(([name, value]) => (
              <div key={name} data-rise>
                <dt className="text-sm text-mist">{name}</dt>
                <dd className="mt-1 text-lg leading-snug font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Stage>
      {more.length > 0 && (
        <Rail title={genre ? `More of the best ${genre.toLowerCase()}` : "More of the best"} href={moviesPath(genre)}>
          {more.map((x) => <PosterCard key={x.id} pick={moviePick(x)} className="w-38 shrink-0 snap-start sm:w-50" />)}
        </Rail>
      )}
    </article>
  );
}
