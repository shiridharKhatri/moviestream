"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import type { Pick } from "@/lib/moods";
import { FINE, gsap, MOVES, useGSAP } from "@/lib/motion";
import { Picture } from "../picture";

/** Deepest poster, in px behind the screen */
const DEEP = 3300;

/** Spreads posters on a widening spiral that keeps the middle clear for the title. */
function place(i: number, total: number) {
  const turn = i * 2.39996;
  const near = i / total;
  const reach = 30 + 11 * ((i * 7) % 5) / 4;
  return {
    "--x": `${(Math.cos(turn) * reach * 1.12).toFixed(2)}vw`,
    "--y": `${(Math.sin(turn) * reach * 1.02).toFixed(2)}svh`,
    "--z": `${Math.round(-DEEP * near + 120)}px`,
    "--r": `${(Math.cos(turn) * -16).toFixed(1)}deg`,
    "--d": `${(near * 0.7).toFixed(2)}s`,
  } as CSSProperties;
}

/**
 * The opening shot: you fly through a tunnel of posters and land on today's
 * film. Only one element (the world) moves, so it stays cheap to render.
 */
export function Flythrough({ posters, children }: { posters: Pick[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOVES, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.to(".world", { z: DEEP + 500, duration: 1, ease: "power1.in" }, 0)
          .to(".title", { scale: 1.5, autoAlpha: 0, duration: 0.26, ease: "power1.in" }, 0.02)
          .fromTo(".landing", { scale: 0.08, autoAlpha: 0 }, { scale: 1, duration: 0.62, ease: "power2.in" }, 0.38)
          .to(".landing", { autoAlpha: 1, duration: 0.1 }, 0.38)
          .fromTo(".landing", { borderRadius: 160 }, { borderRadius: 0, duration: 0.2 }, 0.8)
          .from(".landing [data-front]", { y: 160, autoAlpha: 0, duration: 0.2, ease: "power2.out" }, 0.88)
          .set(".world", { autoAlpha: 0 }, 1)
          // A breath on the landing before the page moves on
          .to({}, { duration: 0.16 });
      });
      mm.add(FINE, () => {
        const yaw = gsap.quickTo(".sway", "rotationY", { duration: 1.1, ease: "power3" });
        const pitch = gsap.quickTo(".sway", "rotationX", { duration: 1.1, ease: "power3" });
        const move = (e: PointerEvent) => {
          yaw((e.clientX / window.innerWidth - 0.5) * 9);
          pitch((0.5 - e.clientY / window.innerHeight) * 7);
        };
        const el = root.current!;
        el.addEventListener("pointermove", move, { passive: true });
        return () => el.removeEventListener("pointermove", move);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative motion-safe:h-[430svh]">
      <div className="top-0 overflow-clip motion-safe:sticky motion-safe:h-svh">
        <div className="absolute inset-x-0 top-0 h-svh perspective-[900px]">
          <div className="sway absolute inset-0 transform-3d">
            <div className="world arrive absolute inset-0 transform-3d">
              {posters.map((p, i) => (
                <div key={p.kind + p.id} className="tunnel absolute top-1/2 left-1/2 w-[clamp(8.5rem,17vw,16rem)]" style={place(i, posters.length)}>
                  <span className="fade relative block aspect-[2/3] overflow-hidden rounded-2xl bg-card">
                    <Picture src={p.image} sizes="(max-width: 800px) 180px, 260px" eager={i < 9} fallback={p.title} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="title relative grid h-svh place-content-center px-4 text-center">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(52%_50%_at_50%_52%,rgb(15_16_20/0.94)_35%,transparent)]" />
          <h1 className="relative text-[clamp(3rem,8.4vw,8rem)] leading-[0.92] font-extrabold tracking-[-0.035em]">
            {["Your next", "obsession is", "in here."].map((line, i) => (
              <span key={line} className="block overflow-clip pb-[0.12em]">
                <span className="line block" style={{ "--d": `${0.25 + i * 0.1}s` } as CSSProperties}>{line}</span>
              </span>
            ))}
          </h1>
          <p className="rise relative mx-auto mt-5 max-w-[34ch] text-xl text-balance" style={{ "--d": "0.8s" } as CSSProperties}>
            The best movies, anime and books, picked for how you feel. Scroll to dive in.
          </p>
        </div>
        <div className="landing relative h-svh overflow-hidden will-change-transform motion-safe:invisible motion-safe:absolute motion-safe:inset-0">
          {children}
        </div>
      </div>
    </section>
  );
}
