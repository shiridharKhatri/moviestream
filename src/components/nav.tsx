"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef } from "react";
import { gsap, MOVES, useGSAP } from "@/lib/motion";
import { Search } from "./icons";
import { Logo } from "./logo";
import { useTheater } from "./player";

const links = [["/", "Home"], ["/movies", "Movies"], ["/anime", "Anime"], ["/books", "Books"]] as const;

/** Reads the URL, so it sits in Suspense with the plain bar as its fallback. */
export function Nav() {
  return (
    <Suspense fallback={<NavBar />}>
      <LiveNav />
    </Suspense>
  );
}

function LiveNav() {
  return <NavBar active={`/${usePathname().split("/")[1]}`} />;
}

function NavBar({ active }: { active?: string }) {
  const { search } = useTheater();
  const list = useRef<HTMLUListElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  /** Puts the highlight on the current link, wherever that is now. */
  const move = (duration: number) => {
    const link = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (!link) return void gsap.set(pill.current, { autoAlpha: 0 });
    gsap.to(pill.current, { x: link.offsetLeft, width: link.offsetWidth, autoAlpha: 1, duration, ease: "expo.out", overwrite: true });
    placed.current = true;
  };

  useGSAP(() => move(placed.current && window.matchMedia(MOVES).matches ? 0.55 : 0), { dependencies: [active] });

  // The links change size with the window and when the font loads
  useGSAP(() => {
    let width = list.current!.offsetWidth;
    const resized = new ResizeObserver(([{ target }]) => {
      const now = (target as HTMLElement).offsetWidth;
      if (now !== width) move(0);
      width = now;
    });
    resized.observe(list.current!);
    return () => resized.disconnect();
  });

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-linear-to-b from-ink/95 from-35% to-transparent [&>*]:pointer-events-auto">
      <div className="mx-auto grid max-w-[84rem] grid-cols-[1fr_auto] items-center gap-4 px-4 py-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="Moviestream home" className="grid size-11 place-items-center text-sun transition-colors hover:text-white">
          <Logo className="size-10" />
        </Link>
        <nav
          aria-label="Main"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 rounded-full bg-card/85 p-1 inset-ring inset-ring-white/10 backdrop-blur-lg md:relative md:bottom-auto md:left-auto md:translate-x-0"
        >
          <span ref={pill} aria-hidden className="invisible absolute inset-y-1 left-1 rounded-full bg-sun" />
          <ul ref={list} className="relative flex">
            {links.map(([path, label]) => (
              <li key={path}>
                <Link
                  href={path}
                  aria-current={active === path ? "page" : undefined}
                  className={`relative block rounded-full px-4.5 py-2.5 text-sm font-semibold transition-colors sm:px-6 ${active === path ? "text-ink" : "text-white hover:text-sun"}`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          onClick={search}
          className="flex h-11 items-center gap-2 justify-self-end rounded-full bg-card/85 px-5 text-sm font-semibold inset-ring inset-ring-white/10 backdrop-blur-lg transition-colors hover:bg-white hover:text-ink"
        >
          <Search /> Search
        </button>
      </div>
    </header>
  );
}
