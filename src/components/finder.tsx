import Form from "next/form";
import Link from "next/link";
import { ChipLabel, SearchSubmit } from "./pending";

export const chip = (on: boolean) =>
  `block rounded-full px-4.5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${on ? "bg-sun text-ink" : "bg-card hover:text-sun"}`;

/** Search box plus genre chips. Works from the URL, so results can be shared. */
export function Finder({ path, noun, q, genre, genres, sort, genreWithSearch, hrefFor }: {
  path: string; noun: string; q: string; genre: string; genres: string[]; sort?: string; genreWithSearch?: boolean;
  /** Address of a genre page, or of the whole list for "" */
  hrefFor: (genre: string) => string;
}) {
  return (
    <div className="mx-auto max-w-[84rem] px-4 pt-10 sm:px-6">
      <Form
        // Remounts so the box follows the URL on back and forward
        key={q}
        action={path}
        role="search"
        className="flex h-15 max-w-2xl items-center rounded-full bg-card p-1.5 pl-6 outline-offset-3 outline-sun has-[input:focus-visible]:outline-2"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={80}
          placeholder={`Search ${noun} by title`}
          aria-label={`Search ${noun} by title`}
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-mist"
        />
        {genreWithSearch && genre && <input type="hidden" name="genre" value={genre} />}
        {sort && <input type="hidden" name="sort" value={sort} />}
        <SearchSubmit />
      </Form>
      <nav aria-label="Genres" className="no-scrollbar -mx-4 mt-5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {["", ...genres].map((g) => (
            <li key={g}>
              <Link
                href={hrefFor(g)}
                scroll={false}
                aria-current={genre === g ? "true" : undefined}
                className={chip(genre === g)}
              >
                <ChipLabel>{g || "All genres"}</ChipLabel>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
