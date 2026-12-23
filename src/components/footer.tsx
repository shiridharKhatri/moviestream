import Link from "next/link";
import { genres } from "@/lib/anilist";
import { shelfPath, shelves, type Shelf } from "@/lib/books";
import { movieGenres } from "@/lib/cinemeta";
import { slug } from "@/lib/site";
import { Stage } from "./stage";

const lists: { title: string; links: [string, string][] }[] = [
  { title: "Best movies", links: movieGenres.map((g) => [g, `/movies/genre/${slug(g)}`]) },
  { title: "Best anime", links: genres.map((g) => [g, `/anime/genre/${slug(g)}`]) },
  { title: "Best books", links: (Object.keys(shelves) as Shelf[]).map((s) => [shelves[s].name, shelfPath(s)]) },
];

const link = "underline underline-offset-4 hover:text-sun";

export function Footer() {
  return (
    <footer className="overflow-clip">
      <Stage className="mx-auto max-w-[84rem] px-4 pt-24 pb-28 sm:px-6 md:pb-10">
        <div data-frame>
          <p aria-hidden data-depth="-22" className="text-center text-[13.4vw] leading-[0.8] font-extrabold tracking-tight text-sun min-[84rem]:text-[11.4rem]">
            MOVIESTREAM
          </p>
        </div>
        <nav aria-label="All lists" className="mt-16 grid gap-10 sm:grid-cols-3">
          {lists.map(({ title, links }) => (
            <div key={title}>
              <h2 className="font-bold">{title}</h2>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-mist">
                {links.map(([name, href]) => (
                  <li key={href}><Link href={href} prefetch={false} className="inline-block py-1 underline-offset-4 hover:text-sun hover:underline">{name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <p className="mt-14 max-w-[75ch] text-sm leading-relaxed text-mist">
          Movie details, ratings and artwork come from{" "}
          <a href="https://github.com/Stremio/stremio-addon-sdk" className={link}>Cinemeta</a>, anime from{" "}
          <a href="https://anilist.co" className={link}>AniList</a>, and books from{" "}
          <a href="https://openlibrary.org" className={link}>Open Library</a>. Posters and covers belong to their
          owners. Moviestream recommends things to watch and read. It doesn’t host them.{" "}
          <Link href="/how-we-pick" className={link}>How we pick</Link>
        </p>
      </Stage>
    </footer>
  );
}
