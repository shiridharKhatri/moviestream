"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, MOVES, useGSAP } from "@/lib/motion";
import { Picture } from "../picture";

/** A hardback that turns to face you and falls open as you scroll. */
export function OpeningBook({ covers }: { covers: { image: string; title: string; author: string }[] }) {
  const root = useRef<HTMLElement>(null);
  const leaves = covers.slice(0, 6);
  const resting = covers[leaves.length] ?? covers[0];
  useGSAP(
    () => {
      gsap.matchMedia().add(MOVES, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.fromTo(".tome", { rotationX: 24, rotationY: -38, rotationZ: 7, scale: 0.78, xPercent: 0 }, { rotationX: 34, rotationY: 0, rotationZ: 0, scale: 1, xPercent: 50, duration: 1, ease: "power1.inOut" }, 0);
        gsap.utils.toArray<HTMLElement>(".leaf", root.current!).forEach((leaf, i) => {
          tl.fromTo(leaf, { rotationY: 0 }, { rotationY: -176 + i * 5, duration: 0.42, ease: "power1.inOut" }, 0.16 + i * 0.1);
        });
        tl.fromTo(".words", { yPercent: 45 }, { yPercent: -12, duration: 1 }, 0);
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} aria-labelledby="books" className="relative motion-safe:h-[300svh]">
      <div className="top-0 flex min-h-svh flex-col items-center justify-center gap-[13svh] overflow-clip py-24 motion-safe:sticky motion-safe:h-svh motion-safe:py-0">
        <div className="words relative z-10 px-4 text-center">
          <h2 id="books" className="text-[clamp(2.6rem,6.4vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">Then put the phone down</h2>
          <p className="mx-auto mt-4 max-w-[38ch] text-lg text-mist text-balance">Our best rated novels, bound in a book you can actually page through.</p>
          <Link href="/books" className="mx-auto mt-6 grid h-13 w-fit place-items-center rounded-full bg-sun px-8 font-bold text-ink transition-colors hover:bg-white">Open the book</Link>
        </div>
        <div aria-hidden className="perspective-[1800px]">
          <div className="tome relative aspect-[3/4] w-[min(40vw,31svh)] transform-3d">
            <span className="absolute -inset-1.5 left-0 rounded-r-lg bg-[#1f3b52]" />
            <span className="page-edges absolute inset-0 -right-1 rounded-r-md" />
            <span className="absolute inset-0 overflow-hidden rounded-r-md bg-paper">
              <Picture src={resting.image} sizes="340px" fallback={resting.title} />
            </span>
            {leaves.map((c, i) => (
              <span key={c.image} className="leaf absolute inset-0 origin-left transform-3d" style={{ zIndex: leaves.length - i, translate: `0 0 ${(leaves.length - i) * 1.5}px` }}>
                <span className="absolute inset-0 overflow-hidden rounded-r-md bg-paper backface-hidden">
                  <Picture src={c.image} sizes="340px" fallback={c.title} />
                </span>
                <span className="paper paper-left absolute inset-0 grid rotate-y-180 place-content-center rounded-l-md p-[12%] text-center font-book text-[#221c15] backface-hidden">
                  <span className="text-[clamp(1.1rem,3.4svh,2.2rem)] leading-[1.05] font-bold text-balance">{(leaves[i + 1] ?? resting).title}</span>
                  <span className="mt-3 text-[clamp(0.8rem,1.7svh,1.1rem)] italic">{(leaves[i + 1] ?? resting).author}</span>
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
