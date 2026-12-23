import Link from "next/link";
import { findAnime, genres, sorts, type AnimeQuery, type Sort } from "@/lib/anilist";
import { animeGuides } from "@/lib/guides";
import { link, one, type Params } from "@/lib/params";
import { animePick } from "@/lib/picks";
import { listSchema } from "@/lib/schema";
import { slug } from "@/lib/site";
import { Crumbs } from "./crumbs";
import { chip, Finder } from "./finder";
import { Guide } from "./guide";
import { JsonLd } from "./json-ld";
import { ChipLabel } from "./pending";
import { PosterCard } from "./poster-card";
import { PosterGrid } from "./poster-grid";
import { Stage } from "./stage";
import { Trouble } from "./trouble";

export function readAnimeQuery(params: Params, genre = one(params, "genre")): AnimeQuery {
  const sort = one(params, "sort");
  const page = Math.floor(Number(one(params, "page")));
  return {
    q: one(params, "q").slice(0, 80),
    genre: genres.includes(genre) ? genre : "",
    sort: Object.hasOwn(sorts, sort) ? (sort as Sort) : "popular",
    page: page >= 1 && page <= 100 ? page : 1,
  };
}

/** A genre has its own address. Searching inside one keeps it in the query. */
export function animeHref({ q, genre, sort, page }: AnimeQuery) {
  const rest = { sort: sort !== "popular" && sort, page: page > 1 && page };
  return genre && !q ? link(`/anime/genre/${slug(genre)}`, rest) : link("/anime", { q, genre, ...rest });
}

export function AnimeFinder({ query }: { query: AnimeQuery }) {
  return (
    <Finder
      path="/anime"
      noun="anime"
      q={query.q}
      genre={query.genre}
      genres={genres}
      sort={query.sort === "popular" ? undefined : query.sort}
      genreWithSearch
      hrefFor={(genre) => animeHref({ ...query, genre, page: 1 })}
    />
  );
}

export async function AnimeResults({ query }: { query: AnimeQuery }) {
  const res = await findAnime(query);
  if (!res.ok) return <Trouble reason={res.reason} source="AniList" retry={animeHref(query)} />;
  const { items, more } = res.data;
  const genre = query.q ? "" : query.genre;
  const name = genre ? `${query.sort === "popular" ? "Popular" : sorts[query.sort].label} ${genre.toLowerCase()} anime` : `${sorts[query.sort].label} anime`;
  return (
    <Stage key={animeHref(query)} className="mx-auto max-w-[84rem] overflow-clip px-4 pt-14 sm:px-6">
      {!query.q && items.length > 0 && <JsonLd data={listSchema(name, items.map((a) => ({ path: `/anime/${a.id}` })))} />}
      {genre && <Crumbs trail={[{ name: "Anime", path: "/anime" }, { name: genre, path: animeHref({ q: "", genre, sort: "popular", page: 1 }) }]} className="mb-4" />}
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 data-lines className="text-[clamp(2rem,5vw,4rem)] leading-tight font-extrabold tracking-tight">
          {query.q ? `Results for “${query.q}”` : name}
          {query.q && query.genre ? ` in ${query.genre}` : ""}
        </h1>
        <ul aria-label="Sort by" className="flex gap-2">
          {(Object.keys(sorts) as Sort[]).map((sort) => (
            <li key={sort}>
              <Link href={animeHref({ ...query, sort, page: 1 })} scroll={false} aria-current={query.sort === sort ? "true" : undefined} className={chip(query.sort === sort)}>
                <ChipLabel>{query.q && sort === "popular" ? "Best match" : sorts[sort].label}</ChipLabel>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {genre && query.page === 1 && <Guide>{animeGuides[genre]}</Guide>}
      {items.length ? (
        <PosterGrid>{items.map((a) => <PosterCard key={a.id} pick={animePick(a)} />)}</PosterGrid>
      ) : (
        <p className="py-20 text-lg text-mist">
          No anime matches. Try the Japanese title, or <Link href="/anime" className="font-semibold text-sun underline underline-offset-4">clear the filters</Link>.
        </p>
      )}
      {(query.page > 1 || more) && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-4 pb-10">
          {query.page > 1 && <Link href={animeHref({ ...query, page: query.page - 1 })} className={chip(false)}>Previous</Link>}
          <span className="text-mist">Page {query.page}</span>
          {more && query.page < 100 && <Link href={animeHref({ ...query, page: query.page + 1 })} className={chip(false)}>Next</Link>}
        </nav>
      )}
    </Stage>
  );
}
