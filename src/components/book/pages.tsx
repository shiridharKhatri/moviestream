import type { ReactNode } from "react";
import type { Book } from "@/lib/books";
import { ArrowUpRight } from "../icons";
import { Picture } from "../picture";

/* Type is sized in cqw, so a page looks the same at any size. */

const Paper = ({ children, folio, side }: { children: ReactNode; folio?: number; side: "left" | "right" }) => (
  <div className={`paper paper-${side} absolute inset-0 flex flex-col px-[9cqw] pt-[10cqw] pb-[7cqw]`}>
    {children}
    {folio && <span className={`mt-auto pt-[3cqw] text-[max(3cqw,0.7rem)] ${side === "right" ? "text-right" : ""}`}>{folio}</span>}
  </div>
);

export function Cover({ name, cloth, books }: { name: string; cloth: string; books: Book[] }) {
  return (
    <div className="cloth absolute inset-0 grid grid-rows-[auto_1fr_auto] justify-items-center p-[9cqw] text-center text-[#f0d89a]" style={{ backgroundColor: cloth }}>
      <p className="text-[4.4cqw]">Moviestream recommends</p>
      <span className="relative my-[7cqw] aspect-[2/3] h-[calc(100%-14cqw)] overflow-hidden rounded-[1cqw] shadow-[0_0_0_0.6cqw_#f0d89a,0_3cqw_6cqw_rgb(0_0_0/0.45)]">
        <Picture src={books[0].cover} sizes="260px" eager fallback={books[0].title} />
      </span>
      <p className="text-[10.5cqw] leading-[1.02] font-bold text-balance">{name}</p>
    </div>
  );
}

export const Endpaper = ({ cloth }: { cloth: string }) => (
  <div className="endpaper absolute inset-0" style={{ backgroundColor: cloth }} />
);

export function Contents({ name, books, onOpen }: { name: string; books: Book[]; onOpen: (index: number) => void }) {
  return (
    <Paper side="right" folio={2}>
      <h2 className="text-[9cqw] leading-none font-bold">{name}</h2>
      <p className="mt-[2.5cqw] text-[max(3.7cqw,0.8rem)] leading-snug">Readers rated these highest on Open Library. One per author.</p>
      <ol className="mt-[5cqw]">
        {books.map((b, i) => (
          <li key={b.id}>
            <button
              type="button"
              onClick={() => onOpen(i)}
              className="flex w-full items-baseline gap-[2cqw] py-[1.55cqw] text-left text-[max(4cqw,0.85rem)] leading-tight hover:text-[#8a2f2f]"
            >
              <span className="min-w-0 truncate font-semibold">{b.title}</span>
              <span className="min-w-[4cqw] flex-1 border-b-2 border-dotted border-current opacity-40" />
              <span className="tabular-nums">{i * 2 + 3}</span>
            </button>
          </li>
        ))}
      </ol>
    </Paper>
  );
}

export function Plate({ book: b, folio }: { book: Book; folio: number }) {
  return (
    <Paper side="left" folio={folio}>
      <div className="grid min-h-0 flex-1 place-items-center">
        <span className="relative aspect-[2/3] w-[66cqw] overflow-hidden rounded-[0.8cqw] shadow-[0_2.5cqw_5cqw_rgb(60_40_20/0.45)]">
          <Picture src={b.cover} sizes="340px" eager fallback={b.title} />
        </span>
      </div>
      {b.rating && (
        <p className="mt-[5cqw] text-center text-[max(4cqw,0.85rem)]">
          <b className="text-[7cqw]">{b.rating}</b> of 5 from {b.votes.toLocaleString("en")} readers
        </p>
      )}
    </Paper>
  );
}

export function Review({ book: b, folio }: { book: Book; folio: number }) {
  return (
    <Paper side="right" folio={folio}>
      <h3 className={`leading-[1.04] font-bold text-balance ${b.title.length > 28 ? "text-[7.6cqw]" : "text-[10cqw]"}`}>{b.title}</h3>
      <p className="mt-[2.5cqw] text-[max(4.4cqw,0.9rem)] italic">{b.author}</p>
      <p className="mt-[1cqw] text-[max(3.6cqw,0.78rem)]">{[b.year && `First published ${b.year}`, b.pages && `${b.pages} pages`].filter(Boolean).join(", ")}</p>
      <div className="mt-[5cqw] min-h-0 flex-1 overflow-hidden mask-[linear-gradient(#000_82%,transparent)]">
        <p className="drop-cap text-[max(4cqw,0.86rem)] leading-[1.5] whitespace-pre-line text-pretty">{b.blurb}</p>
      </div>
      <a href={b.url} target="_blank" rel="noopener noreferrer" className="mt-[4cqw] flex w-fit items-center gap-1.5 text-[max(4cqw,0.86rem)] font-bold text-[#8a2f2f] underline underline-offset-4">
        Find this book <ArrowUpRight />
      </a>
    </Paper>
  );
}

export function Finis({ name, onAgain }: { name: string; onAgain: () => void }) {
  return (
    <Paper side="left">
      <div className="m-auto text-center">
        <p className="text-[12cqw] leading-none font-bold">The end</p>
        <p className="mx-auto mt-[4cqw] max-w-[60cqw] text-[max(4.2cqw,0.86rem)] leading-snug">That was the last page of {name}. Pull another volume off the shelf above.</p>
        <button type="button" onClick={onAgain} className="mt-[5cqw] text-[max(4.2cqw,0.86rem)] font-bold text-[#8a2f2f] underline underline-offset-4">Back to contents</button>
      </div>
    </Paper>
  );
}
