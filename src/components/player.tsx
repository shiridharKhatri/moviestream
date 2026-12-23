"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Hand } from "@/lib/moods";
import { gsap, MOVES, useGSAP } from "@/lib/motion";
import type { Playable } from "@/lib/playable";
import { ArrowUpRight, Close, Search } from "./icons";
import { Picture } from "./picture";

type Theater = { play: (item: Playable) => void; search: () => void };
const TheaterContext = createContext<Theater | null>(null);

export function useTheater() {
  const value = useContext(TheaterContext);
  if (!value) throw new Error("useTheater must be used inside <TheaterProvider>");
  return value;
}

export function TheaterProvider({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState<Playable | null>(null);
  const [searching, setSearching] = useState(false);
  const value = useMemo<Theater>(() => ({ play: setPlaying, search: () => setSearching(true) }), []);
  return (
    <TheaterContext value={value}>
      {children}
      {playing && <Player item={playing} onClose={() => setPlaying(null)} />}
      {searching && <SearchBox onClose={() => setSearching(false)} />}
    </TheaterContext>
  );
}

function Modal({ label, onClose, className, children }: { label: string; onClose: () => void; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);
  useGSAP(() => {
    gsap.matchMedia().add(MOVES, () => {
      // Not autoAlpha: hiding the dialog would take focus out of the search input
      gsap.from(ref.current, { y: 60, scale: 0.94, rotationX: -10, transformPerspective: 1200, opacity: 0, duration: 0.6, ease: "expo.out", clearProps: "all" });
    });
  });
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`mx-auto w-[calc(100%-2rem)] overflow-hidden rounded-3xl bg-card text-white ${className}`}
    >
      {children}
    </dialog>
  );
}

const CloseButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Close"
    className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-xl transition-colors hover:bg-sun hover:text-ink"
  >
    <Close />
  </button>
);

function Player({ item, onClose }: { item: Playable; onClose: () => void }) {
  return (
    <Modal label={`${item.title} trailer`} onClose={onClose} className="my-auto max-w-5xl">
      <div className="relative aspect-video max-h-[72svh] w-full bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtube)}?autoplay=1&rel=0`}
          title={`${item.title} trailer`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      </div>
      <div className="flex items-center justify-between gap-6 p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-bold">{item.title}</h2>
          <p className="mt-1 text-sm text-mist">
            Not playing?{" "}
            <a className="underline underline-offset-4 hover:text-sun" href={`https://www.youtube.com/watch?v=${item.youtube}`} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
            {" "}or see it on{" "}
            <a className="underline underline-offset-4 hover:text-sun" href={item.credit.href} target="_blank" rel="noopener noreferrer">{item.credit.label}</a>.
          </p>
        </div>
        <CloseButton onClick={onClose} />
      </div>
    </Modal>
  );
}

const sections = [["movie", "Movies", "/movies"], ["anime", "Anime", "/anime"], ["book", "Books", null]] as const;

function SearchBox({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ q: string; hand: Hand | null } | null>(null);
  const q = query.trim();
  useEffect(() => {
    if (q.length < 2) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: stop.signal });
        setFound({ q, hand: res.ok ? await res.json() : null });
      } catch {
        if (!stop.signal.aborted) setFound({ q, hand: null });
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [q]);

  const waiting = q.length >= 2 && found?.q !== q;
  const hand = q.length >= 2 ? found?.hand : null;
  const total = hand ? hand.movie.length + hand.anime.length + hand.book.length : 0;
  const status =
    q.length < 2 ? "Type a title to search movies, anime and books at once."
    : waiting ? "Searching…"
    : !hand ? "Search isn’t answering. Try again in a moment."
    : total === 0 ? `Nothing found for “${q}”.`
    : "";

  return (
    <Modal label="Search" onClose={onClose} className="mt-[8svh] max-w-2xl">
      <div className="flex items-center gap-3 p-4">
        <label className="flex h-13 flex-1 items-center gap-3 rounded-full bg-ink px-5 focus-within:outline-2 focus-within:outline-sun">
          <Search />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={80}
            placeholder="Movie, anime or book"
            aria-label="Search movies, anime and books"
            className="w-full bg-transparent outline-none placeholder:text-mist"
          />
        </label>
        <CloseButton onClick={onClose} />
      </div>
      <p role="status" className={status ? "px-6 pt-2 pb-7 text-mist" : "sr-only"}>{status || `${total} results`}</p>
      {hand && total > 0 && (
        <div className={`max-h-[62svh] overflow-y-auto px-3 pb-4 transition-opacity ${waiting ? "opacity-50" : ""}`}>
          {sections.map(([key, name, all]) =>
            hand[key].length > 0 && (
              <section key={key} className="pt-2">
                <div className="flex items-baseline justify-between px-3 pb-1">
                  <h3 className="font-bold">{name}</h3>
                  {all && (
                    <Link href={`${all}?q=${encodeURIComponent(q)}`} onClick={onClose} className="text-sm font-semibold text-sun underline-offset-4 hover:underline">
                      See all
                    </Link>
                  )}
                </div>
                <ul>
                  {hand[key].map((p) => {
                    const inside = (
                      <>
                        <span className="relative h-16 w-11 shrink-0 overflow-hidden rounded-md bg-line">
                          <Picture src={p.image} sizes="48px" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">{p.title}</span>
                          <span className="block truncate text-sm text-mist">{p.note}</span>
                        </span>
                      </>
                    );
                    const look = "flex items-center gap-4 rounded-xl p-2 px-3 hover:bg-ink focus-visible:-outline-offset-2";
                    return (
                      <li key={p.id}>
                        {p.kind === "Book" ? (
                          <a href={p.href} target="_blank" rel="noopener noreferrer" className={look}>{inside}<ArrowUpRight /></a>
                        ) : (
                          <Link href={p.href} onClick={onClose} className={look}>{inside}</Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ),
          )}
        </div>
      )}
    </Modal>
  );
}
