import { cacheLife } from "next/cache";
import { getJson, RETRY_SOON, type Result } from "./result";

/* Open Library: free, no key. One search call returns covers and descriptions. */
const API = "https://openlibrary.org/search.json";

export type Book = {
  id: string;
  title: string;
  author: string;
  year: number | null;
  pages: number | null;
  rating: number | null;
  votes: number;
  blurb: string;
  cover: string;
  url: string;
};

type Raw = {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  number_of_pages_median?: number;
  ratings_average?: number;
  ratings_count?: number;
  description?: string | string[];
  editions?: { docs: { title: string; language?: string[] }[] };
};

const any = (...subjects: string[]) => subjects.map((x) => `-subject:"${x}"`).join(" ");
/** Subject tags are loose. This keeps picture books and memoirs off the novel shelves. */
const novels = any("juvenile fiction", "juvenile literature", "children", "comics & graphic novels", "holocaust");

/** `books` is how the shelf reads in a sentence. */
export const shelves = {
  best: { name: "All-time best", books: "novels of all time", cloth: "#5b2130" },
  "sci-fi": { name: "Science fiction", books: "science fiction books", cloth: "#1f3b52" },
  fantasy: { name: "Fantasy", books: "fantasy books", cloth: "#27463a" },
  mystery: { name: "Mystery", books: "mystery books", cloth: "#4a2733" },
  romance: { name: "Romance", books: "romance books", cloth: "#7a2f35" },
  horror: { name: "Horror", books: "horror books", cloth: "#2b2430" },
  classics: { name: "Classics", books: "classic books", cloth: "#5a3d24" },
} as const;
export const shelfPath = (s: Shelf) => (s === "best" ? "/books" : `/books/${s}`);
export type Shelf = keyof typeof shelves;

const queries: Record<Shelf | "humor", string> = {
  best: `subject:"fiction" ${novels} ratings_count:[200 TO *]`,
  "sci-fi": `subject:"science fiction" ${novels}`,
  fantasy: 'subject:"fantasy"',
  mystery: `subject:"mystery" ${novels}`,
  romance: `subject:"romance" ${novels}`,
  horror: `subject:"horror" ${novels}`,
  classics: 'subject:"classic literature"',
  humor: `subject:"humor" ${novels} ${any("murder", "true crime", "economics")}`,
};

const FIELDS = [
  "key", "title", "author_name", "cover_i", "first_publish_year", "number_of_pages_median",
  "ratings_average", "ratings_count", "description", "editions",
  // Open Library answers 500 if editions are asked for without their key
  "editions.key", "editions.title", "editions.language",
].join(",");

/** Contributors paste markdown, links and source notes into descriptions. */
function tidy(raw: Raw["description"]) {
  return (Array.isArray(raw) ? (raw[0] ?? "") : (raw ?? ""))
    .split(/\n\s*-{3,}|\n\s*\*{3,}|\(\[?source|\[source|\nContains:|\nAlso contained/i)[0]
    .replace(/!?\[([^\]]*)\](\([^)]*\)|\[[^\]]*\])/g, "$1")
    .replace(/^\s*\[\d+\]:.*$/gm, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/<[^>]+>|\*\*|__|[*_](?=\w)|(?<=\w)[*_]/g, "")
    .replace(/\r/g, "")
    .replace(/\n\s*\n+/g, "\n\n")
    .trim();
}

const latin = (s: string) => !/[^\u0000-\u024f\u2000-\u206f]/.test(s);

/** Spots titles that aren't English: accents, or common words from other languages. */
const foreign = (s: string) =>
  /[^\u0000-\u007f\u2010-\u2026]/.test(s) || /\b(le|la|les|il|lo|el|los|las|der|die|das|som|och|een|het|del|della|nome|de)\b/i.test(s);

function shape(b: Raw): Book | null {
  const english = b.editions?.docs.find((e) => e.language?.includes("eng"))?.title;
  // Editions are sometimes filed under the wrong language, so only use one to replace a foreign title
  const picked = (english && foreign(b.title) ? english : b.title).replace(/\s*[[(].*$|\s*:\s*$/, "").trim();
  const title = picked.charAt(0).toUpperCase() + picked.slice(1);
  const author = b.author_name?.[0];
  if (!b.cover_i || !author || !title || !latin(title) || title.length > 70) return null;
  return {
    id: b.key.split("/").pop()!,
    title,
    author: latin(author) ? author : "",
    year: b.first_publish_year ?? null,
    pages: b.number_of_pages_median ?? null,
    rating: b.ratings_average ? Math.round(b.ratings_average * 10) / 10 : null,
    votes: b.ratings_count ?? 0,
    blurb: tidy(b.description),
    cover: `https://covers.openlibrary.org/b/id/${b.cover_i}-L.jpg`,
    url: `https://openlibrary.org${b.key}`,
  };
}

async function query(params: Record<string, string>) {
  return getJson<{ docs: Raw[] }>(`${API}?${new URLSearchParams({ fields: FIELDS, lang: "en", ...params })}`);
}

/** The best rated books on a shelf, one per author so no series takes over. */
export async function bestBooks(shelf: keyof typeof queries): Promise<Result<Book[]>> {
  "use cache";
  const res = await query({
    q: `${queries[shelf]} ratings_count:[40 TO *] language:eng`,
    sort: "rating",
    limit: "50",
  });
  if (!res.ok) {
    cacheLife(RETRY_SOON);
    return res;
  }
  cacheLife("days");
  const seen = new Set<string>();
  const list = res.data.docs.flatMap((raw) => {
    const book = shape(raw);
    if (!book || !book.author || book.blurb.length < 80 || foreign(book.title) || seen.has(book.author)) return [];
    seen.add(book.author);
    return [book];
  });
  return { ok: true, data: list };
}

export async function findBooks(q: string): Promise<Result<Book[]>> {
  "use cache";
  const res = await query({ q, limit: "8" });
  if (!res.ok) {
    cacheLife(RETRY_SOON);
    return res;
  }
  cacheLife("days");
  return { ok: true, data: res.data.docs.flatMap((b) => shape(b) ?? []) };
}
