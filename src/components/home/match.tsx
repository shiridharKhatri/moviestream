"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { moods, type Hand, type Mood, type Pick } from "@/lib/moods";
import { gsap, MOVES, useGSAP } from "@/lib/motion";
import { ArrowUpRight } from "../icons";
import { Picture } from "../picture";

const kinds = ["movie", "anime", "book"] as const;

/** Pick a feeling, get dealt one movie, one anime and one book. */
export function Match({ first, hand }: { first: Mood; hand: Hand }) {
  const root = useRef<HTMLElement>(null);
  const hands = useRef<Partial<Record<Mood, Promise<Hand | null>>>>({});
  const [mood, setMood] = useState<Mood>(first);
  const [shown, setShown] = useState({ hand, round: 0 });
  const [state, setState] = useState<"ready" | "dealing" | "failed">("ready");
  const latest = useRef(0);

  /** Starts on hover, so the cards are usually ready by the click. */
  const fetchHand = (m: Mood) =>
    (hands.current[m] ??= m === first
      ? Promise.resolve(hand)
      : fetch(`/api/match?mood=${m}`)
          .then((r) => (r.ok ? (r.json() as Promise<Hand>) : null))
          .catch(() => null)
          .then((h) => {
            // Forget an incomplete hand, so the next try asks again
            if (!h || kinds.some((k) => !h[k].length)) delete hands.current[m];
            return h;
          }));

  /** Cards sweep off to a pile, then the new three are thrown back and flip over. */
  const deal = async (next: Mood) => {
    const ticket = ++latest.current;
    setMood(next);
    setState("dealing");
    const moving = window.matchMedia(MOVES).matches;
    const cards = gsap.utils.toArray<HTMLElement>(".dealt", root.current!);
    const away = moving
      ? gsap.to(cards, { rotationY: 180, x: (i) => (1 - i) * 60, y: 40, rotation: (i) => (i - 1) * -7, duration: 0.45, ease: "power2.in", stagger: 0.05, overwrite: true }).then()
      : Promise.resolve();
    const [fresh] = await Promise.all([fetchHand(next), away]);
    if (ticket !== latest.current) return;
    const usable = fresh && kinds.some((k) => fresh[k].length) ? fresh : null;
    if (usable) {
      setShown((s) => ({ hand: usable, round: s.round + 1 }));
    }
    setState(usable ? "ready" : "failed");
    if (moving) gsap.to(cards, { rotationY: 0, x: 0, y: 0, rotation: 0, duration: 0.95, ease: "back.out(1.3)", stagger: 0.12, overwrite: true });
  };

  useGSAP(
    () => {
      gsap.matchMedia().add(MOVES, () => {
        gsap.from(".mood", { xPercent: -30, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, scrollTrigger: { trigger: ".moods", start: "top 80%", once: true } });
        gsap.from(".dealt", { rotationY: 180, y: 260, rotation: (i) => (i - 1) * 24, duration: 1.2, ease: "back.out(1.2)", stagger: 0.14, scrollTrigger: { trigger: ".table", start: "top 78%", once: true } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="match" className="relative mx-auto grid max-w-[84rem] gap-x-14 gap-y-12 overflow-x-clip px-4 py-28 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:py-40">
      <div>
        <h2 id="match" className="text-2xl font-semibold text-mist">Tonight I want to</h2>
        <ul className="moods mt-4">
          {(Object.keys(moods) as Mood[]).map((m) => (
            <li key={m} className="mood">
              <button
                type="button"
                aria-pressed={mood === m}
                onPointerEnter={() => void fetchHand(m)}
                onFocus={() => void fetchHand(m)}
                onClick={() => mood !== m && deal(m)}
                className={`block py-1 text-left text-[clamp(1.9rem,3.9vw,3.4rem)] leading-[1.08] font-extrabold tracking-tight transition-[color,translate] duration-500 ease-glide ${
                  mood === m ? "translate-x-3 text-sun" : "text-white/35 hover:translate-x-2 hover:text-white"
                }`}
              >
                {moods[m].say}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="table">
        <ul className="grid grid-cols-3 gap-3 perspective-[1400px] sm:gap-6">
          {kinds.map((kind) => {
            const list = shown.hand[kind];
            const pick = list[shown.round % Math.max(1, list.length)];
            return (
              <li key={kind} className="dealt relative transform-3d will-change-transform">
                <Face pick={pick} kind={kind} />
                <span aria-hidden className="card-back absolute inset-x-0 top-0 aspect-[2/3] rotate-y-180 rounded-xl backface-hidden sm:rounded-2xl" />
              </li>
            );
          })}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => deal(mood)} disabled={state === "dealing"} className="h-13 rounded-full bg-sun px-8 font-bold text-ink transition-colors hover:bg-white disabled:opacity-60">
            Deal me three more
          </button>
          <p role="status" className="text-mist">
            {state === "failed" ? "Couldn’t reach the libraries. Pick another mood or try again." : state === "dealing" ? "Shuffling the deck…" : ""}
          </p>
        </div>
      </div>
    </section>
  );
}

function Face({ pick, kind }: { pick?: Pick; kind: string }) {
  if (!pick) return <p className="grid aspect-[2/3] place-content-center rounded-2xl bg-card p-3 text-center text-sm text-mist">No {kind} right now</p>;
  const inside = (
    <>
      <span className="relative block aspect-[2/3] overflow-hidden rounded-xl bg-card sm:rounded-2xl">
        <Picture key={pick.image} src={pick.image} sizes="(max-width: 640px) 32vw, 260px" fallback={pick.title} />
      </span>
      <span className="mt-3 block text-sm font-semibold text-sun">{pick.kind}</span>
      <span className="line-clamp-2 leading-snug font-bold group-hover:text-sun sm:text-lg">{pick.title}</span>
      <span className="mt-0.5 block text-sm text-mist max-sm:hidden">{pick.why || pick.note}</span>
    </>
  );
  const look = "group block backface-hidden rounded-2xl";
  return pick.kind === "Book" ? (
    <a href={pick.href} target="_blank" rel="noopener noreferrer" className={look}>
      {inside}
      <span className="sr-only">Opens Open Library</span>
      <span aria-hidden className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-ink/85"><ArrowUpRight /></span>
    </a>
  ) : (
    <Link href={pick.href} className={look}>{inside}</Link>
  );
}
