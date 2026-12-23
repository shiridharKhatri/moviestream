/**
 * Each mood maps to a genre in all three libraries. Genres alone are blunt
 * (Pulp Fiction counts as a comedy), so `not` rules out ones that spoil the mood.
 */
export const moods = {
  escape: {
    say: "run away from home",
    movie: { genre: "Adventure", not: ["Crime", "Sci-Fi", "War", "Biography"] },
    anime: { genre: "Adventure", not: ["Horror", "Psychological"] },
    book: "fantasy",
  },
  laugh: {
    say: "laugh out loud",
    movie: { genre: "Comedy", not: ["Crime", "Drama", "War", "Thriller", "Horror"] },
    anime: { genre: "Comedy", not: ["Drama", "Horror", "Psychological", "Thriller", "Adventure"] },
    book: "humor",
  },
  bend: {
    say: "have my mind bent",
    movie: { genre: "Sci-Fi", not: ["Comedy", "Animation", "Family"] },
    anime: { genre: "Sci-Fi", not: ["Comedy", "Sports"] },
    book: "sci-fi",
  },
  love: {
    say: "fall in love",
    movie: { genre: "Romance", not: ["Crime", "War", "Horror", "Thriller", "Mystery"] },
    anime: { genre: "Romance", not: ["Action", "Horror", "Psychological"] },
    book: "romance",
  },
  scare: {
    say: "sleep with the light on",
    movie: { genre: "Horror", not: ["Comedy", "Animation"] },
    anime: { genre: "Horror", not: ["Comedy"] },
    book: "horror",
  },
  solve: {
    say: "solve something",
    movie: { genre: "Mystery", not: ["Fantasy", "Horror"] },
    anime: { genre: "Mystery", not: ["Action", "Horror"] },
    book: "mystery",
  },
} as const;
export type Mood = keyof typeof moods;

export type Pick = {
  kind: "Movie" | "Anime" | "Book";
  id: string;
  title: string;
  note: string;
  why: string;
  image: string;
  href: string;
};
export type Hand = Record<"movie" | "anime" | "book", Pick[]>;
