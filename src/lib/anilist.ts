import { cacheLife } from "next/cache";
import { orLastGood, RETRY_SOON, type Result } from "./result";

/*
 * AniList GraphQL client. Reads need no key.
 * Limit is 90 requests a minute, currently lowered to 30, so every call here is
 * cached. Rows are separate requests because one big query takes over 10s.
 * Docs: https://docs.anilist.co
 */
const ENDPOINT = "https://graphql.anilist.co";

export type Anime = {
  id: number;
  title: string;
  cover: string;
  color: string | null;
  banner: string | null;
  format: string | null;
  year: number | null;
  episodes: number | null;
  score: number | null;
  genres: string[];
  blurb: string;
  trailer: string | null;
};

export type AnimeDetail = Anime & {
  native: string | null;
  romaji: string | null;
  status: string;
  minutes: number | null;
  studio: string | null;
  next: { episode: number; airingAt: number } | null;
  watch: { site: string; url: string; language: string | null }[];
  official: string | null;
  episodeLinks: { title: string; url: string; site: string }[];
  cast: { name: string; image: string; voice: string | null; role: string }[];
  related: Anime[];
  similar: Anime[];
};

type RawAnime = {
  id: number;
  type?: string;
  isAdult: boolean;
  title: { romaji: string | null; english: string | null; native: string | null };
  coverImage: { extraLarge: string; color: string | null };
  bannerImage: string | null;
  format: string | null;
  seasonYear: number | null;
  episodes: number | null;
  averageScore: number | null;
  genres: string[];
  /** Only asked for where a page shows them */
  description?: string | null;
  trailer?: { id: string; site: string } | null;
};

type RawDetail = RawAnime & {
  status: string;
  duration: number | null;
  studios: { nodes: { name: string }[] };
  nextAiringEpisode: { episode: number; airingAt: number } | null;
  externalLinks: { site: string; url: string | null; type: string; language: string | null }[];
  streamingEpisodes: { title: string; url: string; site: string }[];
  characters: {
    edges: {
      role: string;
      node: { name: { full: string }; image: { large: string } };
      voiceActors: { name: { full: string } }[];
    }[];
  };
  relations: { edges: { relationType: string; node: RawAnime }[] };
  recommendations: { nodes: { mediaRecommendation: RawAnime | null }[] };
};

const CARD = `
  id type isAdult
  title { romaji english native }
  coverImage { extraLarge color }
  bannerImage format seasonYear episodes averageScore genres
`;
const FULL = `${CARD} description(asHtml: false) trailer { id site }`;
/** Keeps adult and fan-service titles out of every list. */
const SAFE = `type: ANIME, isAdult: false, genre_not_in: ["Hentai", "Ecchi"]`;

const entities: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', "#039": "'", "#39": "'", nbsp: " ", mdash: "—", ndash: "–", rsquo: "’", hellip: "…",
};
/** Descriptions carry stray HTML and spoiler marks. Reduce them to plain text. */
function plain(text: string | null | undefined) {
  return (text ?? "")
    .replace(/~![\s\S]*?!~/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&([#\w]+);/g, (all, name) => entities[name] ?? all)
    .replace(/\n\s*\n\s*/g, "\n\n")
    .trim();
}

const webUrl = (url: string | null) =>
  url && /^https?:\/\//.test(url) ? url.replace(/^http:/, "https:") : null;

const card = (m: RawAnime): Anime => ({
  id: m.id,
  title: m.title.english ?? m.title.romaji ?? m.title.native ?? "Untitled",
  cover: m.coverImage.extraLarge,
  color: m.coverImage.color,
  banner: m.bannerImage,
  format: m.format,
  year: m.seasonYear,
  episodes: m.episodes,
  score: m.averageScore,
  genres: m.genres,
  blurb: plain(m.description),
  trailer: m.trailer?.site === "youtube" ? m.trailer.id : null,
});

const ask = <T>(query: string, variables: Record<string, unknown> = {}) =>
  orLastGood<T>(query + JSON.stringify(variables), () => send<T>(query, variables));

async function send<T>(query: string, variables: Record<string, unknown>): Promise<Result<T>> {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 404) return { ok: false, reason: "missing" };
    if (res.status === 429) return { ok: false, reason: "busy" };
    if (!res.ok) return { ok: false, reason: "down" };
    const body = (await res.json()) as { data?: T };
    return body.data ? { ok: true, data: body.data } : { ok: false, reason: "down" };
  } catch {
    return { ok: false, reason: "down" };
  }
}

/** AniList allows about 30 requests a minute, so lists and titles are kept for a few hours. */
const A_WHILE = { stale: 300, revalidate: 6 * 3600, expire: 7 * 86400 };

const seasons = ["WINTER", "SPRING", "SUMMER", "FALL"] as const;

const rows = {
  trending: "sort: TRENDING_DESC",
  season: "sort: POPULARITY_DESC, season: $season, seasonYear: $year",
  top: "sort: SCORE_DESC, format: TV",
  upcoming: "sort: POPULARITY_DESC, status: NOT_YET_RELEASED",
} as const;

export async function animeRow(row: keyof typeof rows): Promise<Result<Anime[]>> {
  "use cache";
  const now = new Date();
  const seasonal = row === "season";
  const res = await ask<{ Page: { media: RawAnime[] } }>(
    `query ${seasonal ? "($season: MediaSeason, $year: Int)" : ""} {
      Page(perPage: 18) { media(${SAFE}, ${rows[row]}) { ${row === "trending" ? FULL : CARD} } }
    }`,
    seasonal ? { season: seasons[Math.floor(now.getUTCMonth() / 3)], year: now.getUTCFullYear() } : {},
  );
  if (!res.ok) {
    cacheLife(RETRY_SOON);
    return res;
  }
  cacheLife("hours");
  return { ok: true, data: res.data.Page.media.map(card) };
}

export const sorts = {
  popular: { label: "Popular", value: "POPULARITY_DESC" },
  score: { label: "Top rated", value: "SCORE_DESC" },
  new: { label: "Newest", value: "START_DATE_DESC" },
} as const;
export type Sort = keyof typeof sorts;

export type AnimeQuery = { q: string; genre: string; sort: Sort; page: number };

export async function findAnime({ q, genre, sort, page }: AnimeQuery): Promise<Result<{ items: Anime[]; more: boolean }>> {
  "use cache";
  // AniList treats a null filter as "must be null", so unused ones are left out.
  const declare = ["$page: Int", "$sort: [MediaSort]"];
  const filter = [SAFE, "sort: $sort"];
  const variables: Record<string, unknown> = { page, sort: [q && sort === "popular" ? "SEARCH_MATCH" : sorts[sort].value] };
  if (q) {
    declare.push("$q: String");
    filter.push("search: $q");
    variables.q = q;
  }
  if (genre) {
    declare.push("$genre: String");
    filter.push("genre: $genre");
    variables.genre = genre;
  }
  if (sort === "new") filter.push("status_not: NOT_YET_RELEASED");
  const res = await ask<{ Page: { pageInfo: { hasNextPage: boolean }; media: RawAnime[] } }>(
    `query (${declare.join(", ")}) {
      Page(page: $page, perPage: 24) { pageInfo { hasNextPage } media(${filter.join(", ")}) { ${CARD} } }
    }`,
    variables,
  );
  if (!res.ok) {
    cacheLife(RETRY_SOON);
    return res;
  }
  cacheLife(A_WHILE);
  const { media, pageInfo } = res.data.Page;
  return { ok: true, data: { items: media.map(card), more: pageInfo.hasNextPage } };
}

export async function animeDetail(id: number): Promise<Result<AnimeDetail>> {
  "use cache";
  const res = await ask<{ Media: RawDetail }>(
    `query ($id: Int) {
      Media(id: $id, type: ANIME) {
        ${FULL}
        status duration
        studios(isMain: true) { nodes { name } }
        nextAiringEpisode { episode airingAt }
        externalLinks { site url type language }
        streamingEpisodes { title url site }
        characters(sort: [ROLE, RELEVANCE], perPage: 12) {
          edges { role node { name { full } image { large } } voiceActors(language: JAPANESE) { name { full } } }
        }
        relations { edges { relationType node { ${CARD} } } }
        recommendations(sort: RATING_DESC, perPage: 14) { nodes { mediaRecommendation { ${CARD} } } }
      }
    }`,
    { id },
  );
  if (!res.ok) {
    if (res.reason === "missing") cacheLife("hours");
    else cacheLife(RETRY_SOON);
    return res;
  }
  cacheLife(A_WHILE);
  const m = res.data.Media;
  if (m.isAdult) return { ok: false, reason: "missing" };

  const watch = m.externalLinks.flatMap((l) => {
    const url = webUrl(l.url);
    return l.type === "STREAMING" && url ? [{ site: l.site, url, language: l.language }] : [];
  });
  const safe = (a: RawAnime | null): a is RawAnime => !!a && a.type === "ANIME" && !a.isAdult;
  const unique = (list: Anime[]) => [...new Map(list.map((a) => [a.id, a])).values()];

  return {
    ok: true,
    data: {
      ...card(m),
      native: m.title.native,
      romaji: m.title.romaji,
      status: m.status,
      minutes: m.duration,
      studio: m.studios.nodes[0]?.name ?? null,
      next: m.nextAiringEpisode,
      watch,
      official: webUrl(m.externalLinks.find((l) => l.site === "Official Site")?.url ?? null),
      episodeLinks: m.streamingEpisodes.flatMap((e) => {
        const url = webUrl(e.url);
        return url ? [{ title: e.title, url, site: e.site }] : [];
      }),
      cast: m.characters.edges.map((e) => ({
        name: e.node.name.full,
        image: e.node.image.large,
        voice: e.voiceActors[0]?.name.full ?? null,
        role: e.role,
      })),
      related: unique(m.relations.edges.map((e) => e.node).filter(safe).map(card)),
      similar: unique(m.recommendations.nodes.map((n) => n.mediaRecommendation).filter(safe).map(card)),
    },
  };
}

export const genres = [
  "Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror", "Mystery",
  "Romance", "Sci-Fi", "Slice of Life", "Sports", "Supernatural", "Thriller",
];

const formats: Record<string, string> = {
  TV: "TV series", TV_SHORT: "TV short", MOVIE: "Film", SPECIAL: "Special", OVA: "OVA", ONA: "Web series", MUSIC: "Music video",
};
export const formatName = (f: string | null) => (f ? (formats[f] ?? f) : null);
export const facts = (a: Anime) =>
  [formatName(a.format), a.year, a.episodes && a.episodes > 1 ? `${a.episodes} episodes` : null].filter(Boolean).join(", ");
