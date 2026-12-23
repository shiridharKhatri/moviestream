"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Anime } from "@/lib/anilist";
import { gsap, MOVES, ScrollTrigger, useGSAP } from "@/lib/motion";
import { Picture } from "../picture";

/** Vertical scroll becomes a sideways walk past framed covers. Swipes on phones. */
export function Strip({ anime }: { anime: Anime[] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(`${MOVES} and (min-width: 768px)`, () => {
        const track = root.current!.querySelector<HTMLElement>(".track")!;
        const walk = gsap.to(track, {
          x: () => window.innerWidth - track.scrollWidth,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
        });
        const frames = gsap.utils.toArray<HTMLElement>(".frame", track);
        frames.forEach((frame, i) => {
          const pass = { trigger: frame, containerAnimation: walk, start: "left right", end: "right left", scrub: true } as const;
          // The picture moves against its frame, like looking through a window
          gsap.fromTo(frame.querySelector(".view"), { xPercent: -11 }, { xPercent: 11, ease: "none", scrollTrigger: pass });
          ScrollTrigger.create({
            trigger: frame,
            containerAnimation: walk,
            start: "left 62%",
            end: "right 38%",
            onToggle: (self) => self.isActive && gsap.to(".glow", { backgroundColor: anime[i].color ?? "#34353a", duration: 0.9, overwrite: true }),
          });
        });
        gsap.to(".lead", { xPercent: 45, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "30% top", scrub: 0.6 } });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} aria-labelledby="strip" className="relative md:motion-safe:h-[420svh]">
      <div className="top-0 overflow-clip py-16 md:motion-safe:sticky md:motion-safe:flex md:motion-safe:h-svh md:motion-safe:items-center md:motion-safe:py-0">
        <div aria-hidden className="glow absolute inset-0 bg-line opacity-35 mask-[radial-gradient(70%_80%_at_50%_60%,#000,transparent)]" />
        <div className="track no-scrollbar relative flex items-center gap-6 px-4 max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto sm:px-6 md:gap-[5vw] md:px-[7vw] motion-reduce:overflow-x-auto md:motion-safe:w-max">
          <div className="lead w-[78vw] shrink-0 snap-center md:w-[36vw]">
            <h2 id="strip" className="text-[clamp(2.8rem,6.6vw,6.5rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">Anime everyone is on right now</h2>
            <Link href="/anime" className="mt-6 inline-block text-lg font-semibold text-sun underline-offset-4 hover:underline">Browse all anime</Link>
          </div>
          {anime.map((a, i) => (
            <Link
              key={a.id}
              href={`/anime/${a.id}`}
              className={`frame group relative block w-[70vw] shrink-0 snap-center md:w-[min(25vw,52svh)] ${["md:-translate-y-[5svh]", "md:translate-y-[6svh]", ""][i % 3]}`}
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-3xl bg-card">
                <span className="view absolute inset-y-0 -inset-x-[13%]">
                  <Picture src={a.cover} sizes="(max-width: 768px) 85vw, 36vw" fallback={a.title} />
                </span>
              </span>
              <span className="mt-4 flex items-start justify-between gap-4">
                <span className="line-clamp-2 text-lg leading-snug font-bold group-hover:text-sun">{a.title}</span>
                {a.score && <span className="font-bold text-sun">{a.score}%</span>}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
