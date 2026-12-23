import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { animeHref } from "@/components/anime-browse";
import { railCard } from "@/components/anime-rail";
import { Crumbs } from "@/components/crumbs";
import { ArrowUpRight } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { Lead } from "@/components/lead";
import { PageLoading } from "@/components/page-loading";
import { Picture } from "@/components/picture";
import { PlayButton } from "@/components/play-button";
import { PosterCard } from "@/components/poster-card";
import { Rail } from "@/components/rail";
import { Stage } from "@/components/stage";
import { Trouble } from "@/components/trouble";
import { animeDetail, animeRow, facts, genres, type AnimeDetail } from "@/lib/anilist";
import { animePick } from "@/lib/picks";
import { animeTrailer } from "@/lib/playable";
import { animeSchema } from "@/lib/schema";
import { pageMeta, shareArt, snippet, titled } from "@/lib/site";

/** The current favourites are ready at build time; the rest render on first visit. */
export async function generateStaticParams() {
  const trending = await animeRow("trending");
  const ids = trending.ok ? trending.data.slice(0, 4).map((a) => a.id) : [];
  return (ids.length ? ids : [154587]).map((id) => ({ id: String(id) }));
}

const parse = (id: string) => (/^\d{1,9}$/.test(id) ? Number(id) : null);

export async function generateMetadata({ params }: PageProps<"/anime/[id]">): Promise<Metadata> {
  const id = parse((await params).id);
  if (!id) notFound();
  const res = await animeDetail(id);
  if (!res.ok) {
    if (res.reason === "missing") notFound();
    return { title: "Anime" };
  }
  const a = res.data;
  return pageMeta({
    title: titled(a.title, "Where to Watch, Trailer & Cast"),
    description: snippet(`${a.score ? `${a.score}% on AniList. ` : ""}${a.blurb}`),
    path: `/anime/${a.id}`,
    image: { url: shareArt(a.banner ?? a.cover), alt: a.title },
    type: a.format === "MOVIE" ? "video.movie" : "video.tv_show",
  });
}

export default function Page({ params }: PageProps<"/anime/[id]">) {
  return (
    <main>
      <Suspense fallback={<PageLoading />}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}

const statuses: Record<string, string> = {
  FINISHED: "Finished",
  RELEASING: "Airing now",
  NOT_YET_RELEASED: "Not out yet",
  CANCELLED: "Cancelled",
  HIATUS: "On hiatus",
};
const day = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", timeZone: "UTC" });

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const id = parse((await params).id);
  if (!id) notFound();
  const res = await animeDetail(id);
  if (!res.ok) {
    if (res.reason === "missing") notFound();
    return <div className="pt-24"><Trouble reason={res.reason} source="AniList" retry={`/anime/${id}`} /></div>;
  }
  const a = res.data;
  const genre = a.genres.find((g) => genres.includes(g));
  const genrePath = genre && animeHref({ q: "", genre, sort: "popular", page: 1 });
  const trail = [
    { name: "Anime", path: "/anime" },
    ...(genre && genrePath ? [{ name: genre, path: genrePath }] : []),
    { name: a.title, path: `/anime/${a.id}` },
  ];
  const details = [
    ["Status", statuses[a.status] ?? a.status],
    ["Next episode", a.next && `Episode ${a.next.episode}, ${day.format(a.next.airingAt * 1000)}`],
    ["Episode length", a.minutes && `${a.minutes} min`],
    ["Studio", a.studio],
    ["Genres", a.genres.join(", ")],
    ["Japanese title", a.native],
  ].filter((row): row is [string, string] => !!row[1]);

  return (
    <article>
      <JsonLd data={animeSchema(a)} />
      <Lead image={a.banner ?? a.cover} soft={!a.banner}>
        <h1 className="max-w-[16ch] text-[clamp(2.5rem,7vw,6rem)] leading-[0.98] font-extrabold tracking-[-0.03em] text-balance">{a.title}</h1>
        {a.romaji && a.romaji !== a.title && <p className="mt-3 text-xl">{a.romaji}</p>}
      </Lead>
      <Stage className="mx-auto grid max-w-[84rem] gap-x-16 gap-y-8 px-4 pt-6 sm:px-6 md:grid-cols-[18rem_1fr]">
        <div>
          <ViewTransition name={`art-${a.id}`} share="morph" default="none">
            <div className="relative aspect-[2/3] w-44 overflow-hidden rounded-2xl bg-card md:w-full">
              <Picture src={a.cover} alt={`${a.title} poster`} sizes="(max-width: 768px) 180px, 300px" eager fallback={a.title} />
            </div>
          </ViewTransition>
          <dl className="mt-8 hidden space-y-4 md:block"><Facts rows={details} /></dl>
        </div>
        <div>
          <Crumbs trail={trail} className="mb-5" />
          <p className="text-lg font-semibold">
            {a.score && <span className="mr-4 text-sun">{a.score}% on AniList</span>}
            {facts(a)}
          </p>
          <Watch anime={a} />
          <p className="mt-8 max-w-prose text-lg leading-relaxed whitespace-pre-line text-pretty">
            {a.blurb || "No description yet."}
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-5 md:hidden"><Facts rows={details} /></dl>
          {a.episodeLinks.length > 0 && (
            <details className="mt-8 rounded-3xl bg-card p-6">
              <summary className="cursor-pointer text-lg font-bold">Episodes on {a.episodeLinks[0].site}</summary>
              <ul className="mt-4 max-h-96 space-y-1 overflow-y-auto">
                {a.episodeLinks.map((e) => (
                  <li key={e.url}>
                    <a href={e.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 hover:bg-ink hover:text-sun focus-visible:-outline-offset-2">
                      {e.title} <ArrowUpRight />
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </Stage>
      {a.cast.length > 0 && (
        <Stage className="mx-auto max-w-[84rem] px-4 pt-20 pb-10 sm:px-6">
          <h2 data-lines className="text-[clamp(1.8rem,3.6vw,3rem)] leading-tight font-extrabold tracking-tight">Characters</h2>
          <ul data-rise-group className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {a.cast.map((c, i) => (
              <li key={`${c.name}-${i}`} data-rise className="flex items-center gap-4 rounded-3xl bg-card p-3">
                <span className="relative size-18 shrink-0 overflow-hidden rounded-2xl">
                  <Picture src={c.image} sizes="72px" className="object-top" />
                </span>
                <span>
                  <span className="block font-bold">{c.name}</span>
                  {c.voice && <span className="text-sm text-mist">Voiced by {c.voice}</span>}
                </span>
              </li>
            ))}
          </ul>
        </Stage>
      )}
      {a.related.length > 0 && (
        <Rail title="Related">{a.related.map((r) => <PosterCard key={r.id} pick={animePick(r)} className={railCard} morph={false} />)}</Rail>
      )}
      {a.similar.length > 0 && (
        <Rail title="People also liked">{a.similar.map((r) => <PosterCard key={r.id} pick={animePick(r)} className={railCard} morph={false} />)}</Rail>
      )}
    </article>
  );
}

const Facts = ({ rows }: { rows: [string, string][] }) =>
  rows.map(([name, value]) => (
    <div key={name}>
      <dt className="text-sm text-mist">{name}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  ));

function Watch({ anime: a }: { anime: AnimeDetail }) {
  return (
    <div className="mt-7">
      {a.trailer && (
        <PlayButton item={animeTrailer({ ...a, trailer: a.trailer })} className="h-13 rounded-full bg-sun px-8 font-bold text-ink hover:bg-white">
          Play trailer
        </PlayButton>
      )}
      <h2 className="mt-7 text-lg font-bold">Where to watch</h2>
      {a.watch.length > 0 ? (
        <>
          <ul className="mt-3 flex flex-wrap gap-2.5">
            {a.watch.map((w) => (
              <li key={w.url}>
                <a href={w.url} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center gap-2 rounded-full bg-card px-5 font-semibold inset-ring inset-ring-white/20 hover:bg-white hover:text-ink">
                  {w.site}
                  {w.language && w.language !== "English" ? ` (${w.language})` : ""} <ArrowUpRight />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-mist">What’s available depends on your country and plan.</p>
        </>
      ) : (
        <p className="mt-2 text-mist">
          No official stream listed yet.
          {a.official && (
            <> Check the <a href={a.official} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4 hover:text-sun">official site</a>.</>
          )}
        </p>
      )}
    </div>
  );
}
