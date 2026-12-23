"use client";

import { Children, useRef, type ReactNode } from "react";
import { gsap, MOVES, useGSAP } from "@/lib/motion";

/** Full-screen panels that slide over one another while the last sinks back. */
export function Stack({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOVES, () => {
        const panels = gsap.utils.toArray<HTMLElement>(".panel", root.current!);
        panels.forEach((panel, i) => {
          const enter = { trigger: panel, start: "top bottom", end: "top top", scrub: 0.3 };
          gsap.fromTo(panel.querySelector("[data-back]"), { yPercent: -14, scale: 1.18 }, { yPercent: 0, scale: 1, ease: "none", scrollTrigger: enter });
          gsap.fromTo(panel.querySelector("[data-front]"), { y: 220 }, { y: 0, ease: "power1.out", scrollTrigger: enter });
          if (i > 0) {
            gsap.to(panels[i - 1].querySelector(".sheet"), { scale: 0.9, yPercent: -5, opacity: 0.35, ease: "none", scrollTrigger: { ...enter } });
          }
        });
      });
    },
    { scope: root },
  );
  return (
    <div ref={root}>
      {Children.map(children, (child) => (
        <section className="panel top-0 h-svh min-h-[34rem] motion-safe:sticky">
          <div className="sheet relative size-full overflow-hidden rounded-t-[2.5rem] bg-ink will-change-transform">{child}</div>
        </section>
      ))}
    </div>
  );
}
