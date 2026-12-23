"use client";

import { useRef, type ReactNode } from "react";
import { FINE, gsap, MOVES, SplitText, useGSAP } from "@/lib/motion";

/**
 * Animates server-rendered markup by data attribute, so pages stay on the server:
 *  data-depth="12"  drifts by ±12% of its height as its [data-frame] passes
 *  data-sink="20"   from rest at the top of the page, sinks by 20% as you scroll
 *  data-lines       heading lines slide out from behind a mask
 *  data-rise        lifts in; siblings under [data-rise-group] follow one another
 *  data-tilt        leans toward the pointer
 */
export function Stage({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root.current!);
      const mm = gsap.matchMedia();

      mm.add(MOVES, () => {
        all("[data-depth]").forEach((el) => {
          const depth = Number(el.dataset.depth);
          gsap.fromTo(el, { yPercent: -depth }, {
            yPercent: depth,
            ease: "none",
            scrollTrigger: { trigger: el.closest("[data-frame]") ?? el, start: "top bottom", end: "bottom top", scrub: 0.4 },
          });
        });
        all("[data-sink]").forEach((el) => {
          gsap.to(el, {
            yPercent: Number(el.dataset.sink),
            ease: "none",
            scrollTrigger: { trigger: el.closest("[data-frame]") ?? el, start: 0, end: "bottom top", scrub: 0.4 },
          });
        });
        all("[data-lines]").forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 115,
                duration: 1.1,
                ease: "expo.out",
                stagger: 0.09,
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              }),
          });
        });
        const lift = (targets: HTMLElement[], trigger: HTMLElement) => {
          // Leave anything already on screen alone, so nothing blinks at load
          if (trigger.getBoundingClientRect().top < window.innerHeight * 0.92) return;
          gsap.from(targets, {
            y: 70,
            rotationX: -18,
            autoAlpha: 0,
            transformPerspective: 900,
            transformOrigin: "50% 100%",
            duration: 1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger, start: "top 92%", once: true },
          });
        };
        const groups = all("[data-rise-group]");
        groups.forEach((g) => lift(gsap.utils.toArray<HTMLElement>("[data-rise]", g), g));
        all("[data-rise]").filter((el) => !el.closest("[data-rise-group]")).forEach((el) => lift([el], el));
      });

      mm.add(FINE, () => {
        // One listener for every card. Only the card under the pointer is tweened.
        const el = root.current!;
        let held: HTMLElement | null = null;
        const settle = () => {
          if (held) gsap.to(held, { rotationX: 0, rotationY: 0, z: 0, duration: 0.7, ease: "power3.out", overwrite: "auto" });
          held = null;
        };
        const move = (e: PointerEvent) => {
          const card = (e.target as HTMLElement).closest<HTMLElement>("[data-tilt]");
          if (card !== held) settle();
          if (!card) return;
          held = card;
          const box = card.getBoundingClientRect();
          gsap.to(card, {
            rotationY: ((e.clientX - box.left) / box.width - 0.5) * 16,
            rotationX: (0.5 - (e.clientY - box.top) / box.height) * 12,
            z: 24,
            transformPerspective: 800,
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto",
          });
        };
        el.addEventListener("pointermove", move, { passive: true });
        el.addEventListener("pointerleave", settle);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", settle);
        };
      });
    },
    { scope: root },
  );
  return <div ref={root} className={className}>{children}</div>;
}
