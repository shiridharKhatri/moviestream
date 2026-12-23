"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent as Pointer, type ReactNode } from "react";
import type { Book } from "@/lib/books";
import { gsap, MOVES, useGSAP } from "@/lib/motion";
import { GlassArrows } from "../glass-arrows";
import { Contents, Cover, Endpaper, Finis, Plate, Review } from "./pages";

/** A turning leaf is cut into strips so the paper can bend. */
const STRIPS = 11;

type Turn = { from: number; to: number; forward: boolean };

const phone = "(max-width: 767px)";
const watchPhone = (notify: () => void) => {
  const query = window.matchMedia(phone);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

/**
 * Page order: 0 cover, 1 endpaper, 2 contents, then a cover plate (left) and a
 * write-up (right) per book, and one closing page.
 *
 * Wide screens show spreads: spread s has page 2s-1 on the left and 2s on the
 * right. Phones show single pages and skip the endpaper.
 */
export function FlipBook({ books, name, cloth }: { books: Book[]; name: string; cloth: string }) {
  const single = useSyncExternalStore(watchPhone, () => window.matchMedia(phone).matches, () => false);
  // Changing layout starts the book again, because positions mean different things
  return <Bound key={String(single)} single={single} books={books} name={name} cloth={cloth} />;
}

function Bound({ books, name, cloth, single }: { books: Book[]; name: string; cloth: string; single: boolean }) {
  const last = single ? books.length * 2 + 2 : books.length + 2;
  const pageCount = books.length * 2 + 4;
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const leaf = useRef<HTMLDivElement>(null);
  const progress = useRef({ p: 0 });
  const tween = useRef<gsap.core.Tween | null>(null);
  const held = useRef<{ x: number; forward: boolean; started: boolean; moved: number; time: number } | null>(null);
  const autoplay = useRef<gsap.core.Tween | null>(null);

  /** Which page faces you on each side at a given position */
  const right = (pos: number) => (single ? (pos === 0 ? 0 : pos + 1) : pos * 2);
  const left = (pos: number) => (single ? -1 : pos * 2 - 1);
  const spotOf = (book: number) => (single ? book * 2 + 2 : book + 2);

  /** Bends the leaf. 0 lies on the right, 1 lies on the left. */
  const paint = useCallback((p: number, rigid: boolean, from: number, to: number) => {
    const el = leaf.current;
    const base = -180 * p;
    // The outer edge leads as the page lifts, then trails as it falls
    const curl = rigid ? 0 : -Math.sin(p * Math.PI * 2) * 6.9 - Math.sin(p * Math.PI) * 1.8;
    const angle = (i: number) => gsap.utils.clamp(-180, 0, base + curl * i);
    // Light falls from above, so steep paper is darker
    const steep = (i: number) => Math.sin((-angle(i) * Math.PI) / 180);
    let sum = 0;
    el?.querySelectorAll<HTMLElement>(".strip").forEach((strip, i) => {
      const goal = angle(i);
      strip.style.transform = `rotateY(${(goal - sum).toFixed(3)}deg)`;
      sum = goal;
      // Each strip blends into the next, which hides the joins
      strip.style.setProperty("--in", (steep(i - 0.5) * 0.34).toFixed(3));
      strip.style.setProperty("--out", (steep(i + 0.5) * 0.34).toFixed(3));
    });
    const book = root.current?.querySelector<HTMLElement>(".book");
    if (!book) return;
    book.style.setProperty("--cast", (Math.sin(p * Math.PI) * 0.4).toFixed(3));
    // Closed, the book sits centred on its cover. Open, on its spine.
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    const open = lo > 0 ? 1 : hi === 0 ? 0 : p;
    book.style.setProperty("--open", String(open));
  }, []);

  const rigid = (t: Turn) => Math.min(t.from, t.to) === 0;

  useLayoutEffect(() => {
    if (turn) paint(progress.current.p, Math.min(turn.from, turn.to) === 0, turn.from, turn.to);
    else paint(0, true, at, at);
  }, [turn, at, paint]);

  const settle = useCallback((t: Turn, finish: boolean, seconds: number) => {
    const goal = t.forward === finish ? 1 : 0;
    const done = () => {
      tween.current = null;
      if (finish) setAt(t.to);
      setTurn(null);
    };
    if (!window.matchMedia(MOVES).matches) return done();
    tween.current = gsap.to(progress.current, {
      p: goal,
      duration: seconds,
      ease: seconds > 0.8 ? "power2.inOut" : "power2.out",
      onUpdate: () => paint(progress.current.p, Math.min(t.from, t.to) === 0, t.from, t.to),
      onComplete: done,
    });
  }, [paint]);

  const go = useCallback((to: number) => {
    autoplay.current?.kill();
    if (turn || tween.current || to === at || to < 0 || to > last) return;
    // The page being left goes inert, so keep keyboard focus on the book itself
    if (document.activeElement?.closest(".book")) root.current?.focus({ preventScroll: true });
    const next = { from: at, to, forward: to > at };
    progress.current.p = next.forward ? 0 : 1;
    setTurn(next);
    settle(next, true, rigid(next) ? 1.25 : 1.05);
  }, [at, last, settle, turn]);

  // The cover opens by itself once, so it's obvious this is a real book
  const goNow = useRef(go);
  useEffect(() => {
    goNow.current = go;
  }, [go]);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOVES, () => {
        // A wrapper, because GSAP would absorb the book's own CSS offset
        gsap.from(".entrance", { y: 110, rotationX: 42, transformPerspective: 1600, autoAlpha: 0, duration: 1.3, ease: "expo.out", clearProps: "all" });
        autoplay.current = gsap.delayedCall(1.7, () => goNow.current(1));
      });
    },
    { scope: root },
  );
  useEffect(() => () => void tween.current?.kill(), []);

  /* Dragging a page */
  const down = (e: Pointer<HTMLDivElement>) => {
    if (e.button !== 0 || turn || tween.current) return;
    const box = e.currentTarget.getBoundingClientRect();
    const forward = single ? true : e.clientX > box.left + box.width / 2;
    held.current = { x: e.clientX, forward, started: false, moved: 0, time: e.timeStamp };
  };
  const move = (e: Pointer<HTMLDivElement>) => {
    const h = held.current;
    if (!h) return;
    const dx = e.clientX - h.x;
    if (!h.started) {
      if (Math.abs(dx) < 8) return;
      // On a phone the direction of the swipe decides, since only one page shows
      if (single) h.forward = dx < 0;
      const to = at + (h.forward ? 1 : -1);
      if ((h.forward ? dx > 0 : dx < 0) || to < 0 || to > last) {
        held.current = null;
        return;
      }
      autoplay.current?.kill();
      h.started = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      progress.current.p = h.forward ? 0 : 1;
      setTurn({ from: at, to, forward: h.forward });
    }
    const reach = root.current!.querySelector<HTMLElement>(".book")!.offsetWidth * (single ? 1 : 0.95);
    h.moved = gsap.utils.clamp(0, 1, Math.abs(dx) / reach) * (Math.sign(dx) === (h.forward ? -1 : 1) ? 1 : 0);
    progress.current.p = h.forward ? h.moved : 1 - h.moved;
    if (turn) paint(progress.current.p, rigid(turn), turn.from, turn.to);
  };
  const up = (e: Pointer<HTMLDivElement>) => {
    const h = held.current;
    held.current = null;
    if (!h?.started || !turn) return;
    const flicked = h.moved > 0.06 && e.timeStamp - h.time < 320;
    settle(turn, h.moved > 0.32 || flicked, 0.65);
  };

  const page = (n: number): ReactNode => {
    if (n === 0) return <Cover name={name} cloth={cloth} books={books} />;
    if (n === 1) return <Endpaper cloth={cloth} />;
    if (n === 2) return <Contents name={name} books={books} onOpen={(i) => go(spotOf(i))} />;
    if (n === pageCount - 1) return <Finis name={name} onAgain={() => go(1)} />;
    const book = books[Math.floor((n - 3) / 2)];
    return n % 2 ? <Plate book={book} folio={n} /> : <Review book={book} folio={n} />;
  };

  const base = turn ? (turn.forward ? turn.from : turn.to) : at;
  const under = turn ? (turn.forward ? turn.to : turn.from) : at;
  const showLeft = left(base);
  const showRight = right(under);
  const front = right(base);
  const back = single ? null : left(under);
  // Neighbours stay mounted but hidden, so their art is ready before you turn
  const near = Array.from({ length: pageCount }, (_, n) => n).filter((n) => {
    if (n === showLeft || n === showRight) return true;
    return [at - 1, at + 1].some((s) => s >= 0 && s <= last && (left(s) === n || right(s) === n));
  });

  const reading = at === 0 ? `${name}, closed` : at === 1 ? "Contents" : at === last ? "The end" : books[single ? Math.floor((at - 2) / 2) : at - 2]?.title;

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="book"
      aria-label={`${name}: ${books.length} recommended books`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "PageDown") go(at + 1);
        else if (e.key === "ArrowLeft" || e.key === "PageUp") go(at - 1);
        else return;
        e.preventDefault();
      }}
      className="mx-auto w-fit rounded-3xl p-2 outline-offset-8"
    >
      <div className="entrance perspective-[2200px]">
        <div
          className="book"
          data-single={single || undefined}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          // A drag that ends on a link shouldn't follow it
          onClickCapture={(e) => turn && e.stopPropagation()}
          style={{ "--cloth": cloth, "--read": at / last } as React.CSSProperties}
        >
          <span className="board board-right" />
          <span className="board board-left" />
          <span className="page-edges edge-right" />
          <span className="page-edges edge-left" />
          {near.map((n) => {
            const shown = n === showLeft || n === showRight;
            return (
              <div
                key={n}
                inert={!shown || !!turn}
                className={`page ${!single && n % 2 ? "page-left" : "page-right"} ${shown ? "" : "invisible"}`}
              >
                {page(n)}
                <span className="cast" />
              </div>
            );
          })}
          {turn && (
            <div ref={leaf} className="leaf-3d" aria-hidden inert>
              <Strip i={0} front={page(front)} back={back === null ? <Blank /> : page(back)} />
            </div>
          )}
        </div>
      </div>
      <div className="mt-5 flex sm:mt-8 items-center justify-center gap-6">
        <p className="w-32 text-right text-sm text-mist tabular-nums sm:w-44">{at === 0 ? "Drag or tap to open" : at === last ? "The end" : `${at} of ${last}`}</p>
        <GlassArrows onStep={(by) => go(at + by)} noun="page" className="shrink-0" />
        <p aria-live="polite" className="line-clamp-2 w-32 text-sm sm:w-44">{reading}</p>
      </div>
    </div>
  );
}

const Blank = () => <span className="paper absolute inset-0" />;

/** One slice of the leaf, with the next slice hinged to its outer edge. */
function Strip({ i, front, back }: { i: number; front: ReactNode; back: ReactNode }) {
  return (
    <div className="strip">
      <div className="slice">
        <div className="slice-page" style={{ left: `calc(var(--slice) * ${-i})` }}>{front}</div>
        <span className="shade" />
      </div>
      <div className="slice slice-back">
        <div className="slice-page" style={{ left: `calc(var(--slice) * ${i + 1 - STRIPS})` }}>{back}</div>
        <span className="shade" />
      </div>
      {i < STRIPS - 1 && <Strip i={i + 1} front={front} back={back} />}
    </div>
  );
}
