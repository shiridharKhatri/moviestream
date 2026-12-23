import Link from "next/link";
import { bestMovies, findMovies, movieDetail, movieGenres } from "@/lib/cinemeta";
import { movieGuides } from "@/lib/guides";
import { link } from "@/lib/params";
import { moviePick } from "@/lib/picks";
import { movieTrailer } from "@/lib/playable";
import { listSchema } from "@/lib/schema";
import { slug } from "@/lib/site";
import { Crumbs } from "./crumbs";
import { Finder } from "./finder";
import { Guide } from "./guide";
import { JsonLd } from "./json-ld";
import { Lead } from "./lead";
import { outline, solid, TitleArt } from "./movie-panel";
import { PlayButton } from "./play-button";
import { PosterCard } from "./poster-card";
import { PosterGrid } from "./poster-grid";
import { Stage } from "./stage";
import { Trouble } from "./trouble";

export const moviesPath = (genre: string) => (genre ? `/movies/genre/${slug(genre)}` : "/movies");

/** The movies page, one genre of it, or a search. */
export async function MovieBrowse({ q = "", genre = "" }: { q?: string; genre?: string }) {
  const res = q ? await findMovies(q.toLowerCase()) : await bestMovies(genre);
  const finder = <Finder path="/movies" noun="movies" q={q} genre={genre} genres={movieGenres} hrefFor={moviesPath} />;
  if (!res.ok) return <div className="pt-24">{finder}<Trouble reason={res.reason} source="The movie database" retry={q ? link("/movies", { q }) : moviesPath(genre)} /></div>;

  const [top, ...rest] = res.data;
  const detail = !q && top ? await movieDetail(top.id) : null;
  const lead = detail?.ok ? detail.data : null;
  const list = lead ? rest : res.data;
  const name = `The best ${genre ? `${genre.toLowerCase()} movies` : "movies to watch"}`;
  // The page heading sits on the opening picture, or on the list when there isn't one
  const Heading = lead ? "h2" : "h1";
  return (
    <>
      {!q && <JsonLd data={listSchema(name, res.data.map((m) => ({ path: `/movies/${m.id}` })))} />}
      {lead && (
        <Lead key={lead.id} image={lead.backdrop}>
          {genre && <Crumbs trail={[{ name: "Movies", path: "/movies" }, { name: genre, path: moviesPath(genre) }]} className="mb-3 [&_ol]:text-white" />}
          <h1 className="mb-6 text-xl font-semibold">{name}, starting with this one</h1>
          <TitleArt movie={lead} />
          <p className="mt-5 line-clamp-3 max-w-[56ch] text-lg leading-relaxed">{lead.blurb}</p>
          <p className="mt-2 font-semibold"><span className="text-sun">{lead.rating} on IMDb.</span> {lead.awards}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/movies/${lead.id}`} className={solid}>See why</Link>
            {lead.trailer && <PlayButton item={movieTrailer({ ...lead, trailer: lead.trailer })} className={outline}>Play trailer</PlayButton>}
          </div>
        </Lead>
      )}
      <div className={lead ? "" : "pt-24"}>{finder}</div>
      <Stage key={q + genre} className="mx-auto max-w-[84rem] overflow-clip px-4 pt-20 sm:px-6">
        <Heading data-lines className="text-[clamp(2rem,5vw,4rem)] leading-tight font-extrabold tracking-tight">
          {q ? `Results for “${q}”` : genre ? `The best of ${genre.toLowerCase()}` : "The best of everything"}
        </Heading>
        {!q && <Guide>{movieGuides[genre]}</Guide>}
        {list.length ? (
          <PosterGrid>{list.map((m) => <PosterCard key={m.id} pick={moviePick(m)} />)}</PosterGrid>
        ) : (
          <p className="py-20 text-lg text-mist">
            No movie matches. Check the spelling, or <Link href="/movies" className="font-semibold text-sun underline underline-offset-4">see the best ones</Link>.
          </p>
        )}
      </Stage>
    </>
  );
}
