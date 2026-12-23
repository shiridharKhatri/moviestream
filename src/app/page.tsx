import type { Metadata } from "next";
import { Flythrough } from "@/components/home/flythrough";
import { Match } from "@/components/home/match";
import { OpeningBook } from "@/components/home/opening-book";
import { Stack } from "@/components/home/stack";
import { Strip } from "@/components/home/strip";
import { JsonLd } from "@/components/json-ld";
import { MoviePanel } from "@/components/movie-panel";
import { animeRow } from "@/lib/anilist";
import { bestBooks } from "@/lib/books";
import { bestMovies, todaysPicks } from "@/lib/cinemeta";
import { animePick, bookPick, handFor, moviePick } from "@/lib/picks";
import { siteSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "What to Watch Next: Best Movies, Anime & Books",
  description: "Not sure what to watch or read next? Pick a mood and get one movie, one anime and one book, chosen from the highest rated titles of all time.",
  path: "/",
});

export default async function Home() {
  const [picks, movies, anime, books, hand] = await Promise.all([
    todaysPicks(4),
    bestMovies(),
    animeRow("trending"),
    bestBooks("fantasy"),
    handFor("escape"),
  ]);
  const shows = anime.ok ? anime.data : [];
  const novels = books.ok ? books.data : [];
  const decks = [
    movies.ok ? movies.data.slice(0, 12).map(moviePick) : [],
    shows.slice(0, 9).map(animePick),
    novels.slice(0, 5).map(bookPick),
  ];
  // Shuffle the three kinds together so the tunnel is mixed all the way down
  const posters = Array.from({ length: 12 }, (_, i) => decks.flatMap((d) => d[i] ?? [])).flat();

  return (
    <main>
      <JsonLd data={siteSchema()} />
      <Flythrough posters={posters}>{picks[0] && <MoviePanel movie={picks[0]} />}</Flythrough>
      <Stack>{picks.slice(1).map((m) => <MoviePanel key={m.id} movie={m} />)}</Stack>
      <Match first="escape" hand={hand} />
      {shows.length > 0 && <Strip anime={shows.slice(0, 9)} />}
      {novels.length > 0 && <OpeningBook covers={novels.map((b) => ({ image: b.cover, title: b.title, author: b.author }))} />}
    </main>
  );
}
