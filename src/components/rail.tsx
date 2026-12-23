"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { gsap, MOVES, useGSAP } from "@/lib/motion";
import { GlassArrows } from "./glass-arrows";

/** A titled row that scrolls sideways. Children are <li> cards. */
export function Rail({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOVES, () => {
        // Cards fan in from the right, like a deck being spread
        const cards = gsap.utils.toArray<HTMLElement>(list.current!.children).slice(0, 8);
        gsap.from(cards, {
          x: (i) => 140 + i * 46,
          rotationY: -38,
          transformPerspective: 900,
          transformOrigin: "0% 50%",
          autoAlpha: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.045,
          scrollTrigger: { trigger: root.current, start: "top 86%", once: true },
        });
      });
    },
    { scope: root },
  );
  const step = (by: -1 | 1) => list.current?.scrollBy({ left: by * list.current.clientWidth * 0.8, behavior: "smooth" });
  const edge = "min-[84rem]:scroll-px-[calc((100vw-84rem)/2+1.5rem)] min-[84rem]:px-[calc((100vw-84rem)/2+1.5rem)]";
  return (
    <section ref={root} className="overflow-x-clip py-10">
      <div className="mx-auto flex max-w-[84rem] items-end justify-between gap-6 px-4 sm:px-6">
        <div>
          <h2 className="text-[clamp(1.8rem,3.6vw,3rem)] leading-tight font-extrabold tracking-tight">{title}</h2>
          {href && <Link href={href} className="mt-1.5 inline-block font-semibold text-sun underline-offset-4 hover:underline">See all</Link>}
        </div>
        <GlassArrows onStep={step} noun="titles" className="shrink-0" />
      </div>
      <ul ref={list} className={`no-scrollbar mt-6 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pt-1 pb-3 sm:scroll-px-6 sm:gap-5 sm:px-6 ${edge}`}>
        {children}
      </ul>
    </section>
  );
}
