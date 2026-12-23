import type { AnimeDetail } from "./anilist";
import type { Book } from "./books";
import type { Movie } from "./cinemeta";
import { absolute, NAME } from "./site";

/*
 * Structured data for search engines (schema.org).
 * Star ratings are left out on purpose: Google only accepts ratings collected
 * from a site's own users, and ours come from IMDb, AniList and Open Library.
 */
const person = (name: string) => ({ "@type": "Person", name });

export const siteSchema = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": absolute("/#website"), name: NAME, url: absolute("/"), inLanguage: "en", publisher: { "@id": absolute("/#organization") } },
    { "@type": "Organization", "@id": absolute("/#organization"), name: NAME, url: absolute("/"), logo: absolute("/icon-512.png") },
  ],
});

export type Crumb = { name: string; path: string };
export const crumbSchema = (trail: Crumb[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absolute(c.path) })),
});

/** A ranked list whose entries have their own pages here. */
export const listSchema = (name: string, items: { path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: items.length,
  itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(x.path) })),
});

export const bookListSchema = (name: string, books: Book[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: books.length,
  itemListElement: books.map((b, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Book",
      name: b.title,
      author: person(b.author),
      image: b.cover,
      url: b.url,
      datePublished: b.year ? String(b.year) : undefined,
      numberOfPages: b.pages ?? undefined,
    },
  })),
});

export function movieSchema(m: Movie) {
  const minutes = /(\d+) min/.exec(m.runtime ?? "")?.[1];
  return {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: m.title,
    url: absolute(`/movies/${m.id}`),
    image: [m.poster, m.backdrop],
    description: m.blurb || undefined,
    genre: m.genres,
    datePublished: m.year ?? undefined,
    duration: minutes && `PT${minutes}M`,
    director: m.director?.split(", ").map(person),
    actor: m.cast.map(person),
    award: m.awards ?? undefined,
    sameAs: `https://www.imdb.com/title/${m.id}/`,
  };
}

export function animeSchema(a: AnimeDetail) {
  const film = a.format === "MOVIE";
  return {
    "@context": "https://schema.org",
    "@type": film ? "Movie" : "TVSeries",
    name: a.title,
    alternateName: [a.romaji, a.native].filter((n) => n && n !== a.title),
    url: absolute(`/anime/${a.id}`),
    image: [a.cover, a.banner].filter(Boolean),
    description: a.blurb || undefined,
    genre: a.genres,
    [film ? "datePublished" : "startDate"]: a.year ? String(a.year) : undefined,
    numberOfEpisodes: film ? undefined : (a.episodes ?? undefined),
    productionCompany: a.studio ? { "@type": "Organization", name: a.studio } : undefined,
    actor: [...new Set(a.cast.flatMap((c) => c.voice ?? []))].map(person),
    sameAs: `https://anilist.co/anime/${a.id}`,
  };
}
