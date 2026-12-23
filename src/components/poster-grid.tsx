"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOVES, useGSAP } from "@/lib/motion";

/** A poster wall whose columns scroll at different speeds. Children are <li>. */
export function PosterGrid({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ move: MOVES, wide: "(min-width: 768px)" }, (ctx) => {
        if (!ctx.conditions!.move) return;
        const drift = ctx.conditions!.wide ? 90 : 26;
        const items = gsap.utils.toArray<HTMLElement>(list.current!.children);
        const lefts = [...new Set(items.map((li) => li.offsetLeft))].sort((a, b) => a - b);
        lefts.forEach((left, i) => {
          if (i % 2 === 0) return;
          gsap.fromTo(
            items.filter((li) => li.offsetLeft === left),
            { y: drift },
            { y: -drift, ease: "none", scrollTrigger: { trigger: list.current, start: "top bottom", end: "bottom top", scrub: 0.5 } },
          );
        });
      });
    },
    { scope: list, dependencies: [children], revertOnUpdate: true },
  );
  return (
    <ul ref={list} className="grid grid-cols-2 gap-x-4 gap-y-10 py-24 sm:grid-cols-3 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-5">
      {children}
    </ul>
  );
}
