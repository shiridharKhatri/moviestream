import { facts, findAnime, type Anime } from "./anilist";
import { bestBooks, type Book } from "./books";
import { bestMovies, movieFacts, type Movie } from "./cinemeta";
import { moods, type Hand, type Mood, type Pick } from "./moods";

export const moviePick = (m: Movie): Pick => ({
  kind: "Movie",
  id: m.id,
  title: m.title,
  note: movieFacts(m).slice(0, 2).join(", "),
  why: m.rating ? `${m.rating} on IMDb` : "",
  image: m.poster,
  href: `/movies/${m.id}`,
});
export const animePick = (a: Anime): Pick => ({
  kind: "Anime",
  id: String(a.id),
  title: a.title,
  note: facts(a),
  why: a.score ? `${a.score}% on AniList` : "",
  image: a.cover,
  href: `/anime/${a.id}`,
});
export const bookPick = (b: Book): Pick => ({
  kind: "Book",
  id: b.id,
  title: b.title,
  note: [b.author, b.year].filter(Boolean).join(", "),
  why: b.rating ? `${b.rating} of 5 on Open Library` : "",
  image: b.cover,
  href: b.url,
});

/** Ten candidates of each kind for one mood. A library that is down is left empty. */
export async function handFor(mood: Mood): Promise<Hand> {
  const m = moods[mood];
  const [movies, anime, books] = await Promise.all([
    bestMovies(m.movie.genre),
    findAnime({ q: "", genre: m.anime.genre, sort: "popular", page: 1 }),
    bestBooks(m.book),
  ]);
  const suits = (x: { genres: string[] }, not: readonly string[]) => !x.genres.some((g) => not.includes(g));
  return {
    movie: movies.ok ? movies.data.filter((x) => suits(x, m.movie.not)).slice(0, 10).map(moviePick) : [],
    anime: anime.ok ? anime.data.items.filter((a) => (a.score ?? 0) >= 72 && suits(a, m.anime.not)).slice(0, 10).map(animePick) : [],
    book: books.ok ? books.data.slice(0, 10).map(bookPick) : [],
  };
}
