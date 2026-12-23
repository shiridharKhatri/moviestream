import Link from "next/link";
import { bestBooks, shelfPath, shelves, type Shelf } from "@/lib/books";
import { bookGuides } from "@/lib/guides";
import { bookListSchema } from "@/lib/schema";
import { Guide } from "../guide";
import { JsonLd } from "../json-ld";
import { ChipLabel } from "../pending";
import { Picture } from "../picture";
import { Stage } from "../stage";
import { Trouble } from "../trouble";
import { FlipBook } from "./flip-book";

/** One volume of the library: the book you page through, then its titles as a list. */
export async function Library({ shelf }: { shelf: Shelf }) {
  const { name, books: noun, cloth } = shelves[shelf];
  const res = await bestBooks(shelf);
  const books = res.ok ? res.data : [];
  return (
    <main className="book-room overflow-x-clip pt-20 pb-10 sm:pt-28">
      <h1 className="px-4 text-center text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[0.98] font-extrabold tracking-[-0.03em] text-balance">
        The best {noun}
      </h1>
      <nav aria-label="Volumes" className="mx-auto mt-4 w-fit sm:mt-7 max-w-full">
        <ul className="no-scrollbar flex items-end gap-1.5 overflow-x-auto px-4 pt-3 sm:gap-2">
          {(Object.keys(shelves) as Shelf[]).map((s) => (
            <li key={s} className="shrink-0">
              <Link
                href={shelfPath(s)}
                scroll={false}
                aria-current={s === shelf ? "true" : undefined}
                className={`spine block px-5 font-semibold transition-[padding,filter] duration-500 ease-glide ${s === shelf ? "pt-3.5 pb-5" : "py-2.5 brightness-75 hover:pb-4 hover:brightness-110"}`}
                style={{ backgroundColor: shelves[s].cloth }}
              >
                <ChipLabel>{shelves[s].name}</ChipLabel>
              </Link>
            </li>
          ))}
        </ul>
        <div aria-hidden className="h-2.5 rounded-sm bg-[linear-gradient(#6b4a30,#3b2718)] shadow-[0_14px_30px_rgb(0_0_0/0.5)]" />
      </nav>
      {books.length < 3 ? (
        <Trouble reason={res.ok ? "down" : res.reason} source="Open Library" retry={shelfPath(shelf)} />
      ) : (
        <>
          <div className="pt-8 sm:pt-12">
            <FlipBook key={shelf} books={books.slice(0, 8)} name={name} cloth={cloth} />
          </div>
          <JsonLd data={bookListSchema(`The best ${noun}`, books.slice(0, 18))} />
          <Stage className="mx-auto max-w-[84rem] px-4 pt-28 sm:px-6">
            <h2 data-lines className="text-[clamp(2rem,4.4vw,3.6rem)] leading-tight font-extrabold tracking-tight">What’s in this volume</h2>
            <Guide>{bookGuides[shelf]}</Guide>
            <ol data-rise-group className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
              {books.slice(0, 8).map((b) => (
                <li key={b.id} data-rise className="border-t border-line pt-6">
                  <h3 className="text-2xl leading-tight font-bold">
                    <a href={b.url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-sun hover:underline">{b.title}</a>
                  </h3>
                  <p className="mt-1.5 text-mist">
                    {b.author}{b.year ? `, ${b.year}` : ""}{b.rating && <span className="font-semibold text-sun">. {b.rating} of 5 from {b.votes.toLocaleString("en")} readers</span>}
                  </p>
                  <p className="mt-3 line-clamp-4 max-w-[62ch] leading-relaxed">{b.blurb}</p>
                </li>
              ))}
            </ol>
          </Stage>
          {books.length > 8 && (
            <Stage className="mx-auto max-w-[84rem] px-4 pt-32 sm:px-6">
              <h2 data-lines className="text-[clamp(2rem,4.4vw,3.6rem)] leading-tight font-extrabold tracking-tight">More {shelf === "best" ? "novels" : noun} worth your evening</h2>
              <ul data-rise-group className="mt-14 grid grid-cols-2 gap-x-8 gap-y-14 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-14">
                {books.slice(8, 18).map((b) => (
                  <li key={b.id} data-rise>
                    <a href={b.url} target="_blank" rel="noopener noreferrer" className="group block">
                      <span className="hardback block" style={{ "--cloth": cloth } as React.CSSProperties}>
                        <span className="hardback-body relative block aspect-[2/3]">
                          <span className="hardback-front absolute inset-0 overflow-hidden rounded-r-md bg-card">
                            <Picture src={b.cover} sizes="(max-width: 640px) 42vw, 200px" fallback={b.title} />
                          </span>
                          <span aria-hidden className="hardback-pages" />
                        </span>
                      </span>
                      <span className="mt-5 line-clamp-2 leading-snug font-bold group-hover:text-sun">{b.title}</span>
                      <span className="mt-1 block text-sm text-mist">{b.author}</span>
                      {b.rating && <span className="block text-sm font-semibold text-sun">{b.rating} of 5</span>}
                      <span className="sr-only">Opens Open Library</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Stage>
          )}
        </>
      )}
    </main>
  );
}
