import type { NextRequest } from "next/server";
import { findAnime } from "@/lib/anilist";
import { findBooks } from "@/lib/books";
import { findMovies } from "@/lib/cinemeta";
import type { Hand } from "@/lib/moods";
import { animePick, bookPick, moviePick } from "@/lib/picks";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 80);
  if (q.length < 2) return Response.json({ movie: [], anime: [], book: [] } satisfies Hand);
  const [movies, anime, books] = await Promise.all([
    findMovies(q),
    findAnime({ q, genre: "", sort: "popular", page: 1 }),
    findBooks(q),
  ]);
  return Response.json({
    movie: movies.ok ? movies.data.slice(0, 4).map(moviePick) : [],
    anime: anime.ok ? anime.data.items.slice(0, 4).map(animePick) : [],
    book: books.ok ? books.data.slice(0, 4).map(bookPick) : [],
  } satisfies Hand);
}
