import { cacheLife } from "next/cache";
import { getJson, RETRY_SOON, type Result } from "./result";

/*
 * Movies come from Cinemeta, the open metadata service run by Stremio.
 * No key needed. It has no published rate limit or guarantee, so everything is
 * cached for a day and callers must cope with it being down.
 */
const API = "https://v3-cinemeta.strem.io";
const IMAGES = "https://images.metahub.space";

export type Movie = {
  id: string;
  title: string;
  year: string | null;
  rating: number | null;
  runtime: string | null;
  genres: string[];
  blurb: string;
  awards: string | null;
  director: string | null;
  cast: string[];
  trailer: string | null;
  poster: string;
  backdrop: string;
  /** Transparent title artwork. Only set once we know it exists. */
  logo: string | null;
};

type Raw = {
  id: string;
  name: string;
  year?: string;
  releaseInfo?: string;
  imdbRating?: string | null;
  runtime?: string | null;
  genres?: string[];
  description?: string | null;
  awards?: string | null;
  director?: string[] | null;
  cast?: string[] | null;
  trailers?: { source: string }[];
  poster?: string | null;
};

const shape = (m: Raw): Movie => ({
  id: m.id,
  title: m.name,
  year: (m.year ?? m.releaseInfo)?.slice(0, 4) || null,
  rating: Number(m.imdbRating) || null,
  runtime: m.runtime || null,
  genres: m.genres ?? [],
  blurb: m.description ?? "",
  awards: m.awards && m.awards !== "N/A" ? m.awards.replace(/ total$/, "") : null,
  director: m.director?.join(", ") || null,
  cast: m.cast ?? [],
  trailer: m.trailers?.find((t) => /^[\w-]{11}$/.test(t.source))?.source ?? null,
  poster: `${IMAGES}/poster/medium/${m.id}/img`,
  backdrop: `${IMAGES}/background/medium/${m.id}/img`,
  logo: null,
});

/** New releases can rate high on a handful of votes, so ask for some recognition too. */
const proven = (m: Raw) => /Oscar/.test(m.awards ?? "") || Number(/(\d+) wins?/.exec(m.awards ?? "")?.[1] ?? 0) >= 8;

const isImdb = (id: string) => /^tt\d{5,10}$/.test(id);

export const movieGenres = [
  "Action", "Adventure", "Animation", "Comedy", "Crime", "Drama", "Fantasy",
  "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller", "War", "Western",
];

async function catalog(genre: string, skip: number) {
  const extra = [genre && `genre=${encodeURIComponent(genre)}`, skip && `skip=${skip}`].filter(Boolean).join("&");
  return getJson<{ metas: Raw[] }>(`${API}/catalog/movie/top${extra ? `/${extra}` : ""}.json`);
}

/** Popular films, kept only if they rate highly, best first. */
export async function bestMovies(genre = ""): Promise<Result<Movie[]>> {
  "use cache";
  const pages = await Promise.all((genre ? [0, 50, 100] : [0, 50, 100, 150, 200]).map((skip) => catalog(genre, skip)));
  const good = pages.flatMap((p) => (p.ok ? p.data.metas : []));
  if (!good.length) {
    cacheLife(RETRY_SOON);
    return { ok: false, reason: "down" };
  }
  cacheLife("days");
  const floor = genre ? 7 : 7.9;
  const list = [...new Map(good.map((m) => [m.id, m])).values()]
    .filter((m) => isImdb(m.id) && m.poster && proven(m))
    .map(shape)
    .filter((m) => (m.rating ?? 0) >= floor)
    .sort((a, b) => b.rating! - a.rating!);
  return { ok: true, data: list.slice(0, 60) };
}

async function exists(url: string) {
  try {
    return (await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(6000) })).ok;
  } catch {
    return false;
  }
}
async function dress(m: Movie): Promise<Movie> {
  const logo = `${IMAGES}/logo/medium/${m.id}/img`;
  return { ...m, logo: (await exists(logo)) ? logo : null };
}

/** A few of the best, different every day. */
export async function todaysPicks(count: number): Promise<Movie[]> {
  "use cache";
  const best = await bestMovies();
  if (!best.ok) {
    cacheLife(RETRY_SOON);
    return [];
  }
  cacheLife("days");
  const pool = best.data.filter((m) => m.trailer && m.blurb).slice(0, 48);
  const day = Math.floor(Date.now() / 86_400_000);
  const stride = Math.max(1, Math.floor(pool.length / count));
  const picks = Array.from({ length: Math.min(count, pool.length) }, (_, i) => pool[(day * 5 + i * stride) % pool.length]);
  return Promise.all([...new Set(picks)].map(dress));
}

export async function movieDetail(id: string): Promise<Result<Movie>> {
  "use cache";
  if (!isImdb(id)) {
    cacheLife("max");
    return { ok: false, reason: "missing" };
  }
  const res = await getJson<{ meta?: Raw }>(`${API}/meta/movie/${id}.json`);
  if (!res.ok || !res.data.meta?.name) {
    if (res.ok || res.reason === "missing") cacheLife("hours");
    else cacheLife(RETRY_SOON);
    return { ok: false, reason: res.ok ? "missing" : res.reason };
  }
  cacheLife("days");
  return { ok: true, data: await dress(shape(res.data.meta)) };
}

export async function findMovies(q: string): Promise<Result<Movie[]>> {
  "use cache";
  const res = await getJson<{ metas: Raw[] }>(`${API}/catalog/movie/top/search=${encodeURIComponent(q)}.json`);
  if (!res.ok) {
    cacheLife(RETRY_SOON);
    return res;
  }
  cacheLife("days");
  return { ok: true, data: res.data.metas.filter((m) => isImdb(m.id) && m.poster && m.releaseInfo).map(shape) };
}

export const movieFacts = (m: Movie) => [m.year, m.runtime, m.genres.slice(0, 3).join(", ")].filter(Boolean);
