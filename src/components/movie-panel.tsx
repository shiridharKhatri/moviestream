import Link from "next/link";
import { movieFacts, type Movie } from "@/lib/cinemeta";
import { movieTrailer } from "@/lib/playable";
import { Picture } from "./picture";
import { PlayButton } from "./play-button";

export const solid = "grid h-13 place-items-center rounded-full bg-sun px-8 font-bold text-ink transition-colors hover:bg-white";
export const outline = "grid h-13 place-items-center rounded-full px-8 font-semibold inset-ring inset-ring-white/60 transition-colors hover:bg-white hover:text-ink";

/** Title artwork from the API, or the title set in type. */
export function TitleArt({ movie: m, as: Tag = "h2" }: { movie: Movie; as?: "h1" | "h2" }) {
  return (
    <Tag className="text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.98] font-extrabold tracking-tight text-balance">
      {m.logo ? (
        <>
          <span className="sr-only">{m.title}</span>
          <span className="relative block aspect-[80/31] w-[min(74vw,31rem)]">
            <Picture src={m.logo} sizes="(max-width: 640px) 74vw, 496px" eager className="object-contain! object-left-bottom drop-shadow-[0_0_18px_rgb(255_255_255/0.16)]" />
          </span>
        </>
      ) : m.title}
    </Tag>
  );
}

/** Full-screen recommendation: backdrop, title artwork and why it's worth it. */
export function MoviePanel({ movie: m, eager }: { movie: Movie; eager?: boolean }) {
  return (
    <>
      <div data-back className="absolute inset-x-0 -inset-y-[9%] will-change-transform">
        <Picture src={m.backdrop} sizes="100vw" eager={eager} className="object-[50%_25%]" />
      </div>
      <div className="absolute inset-0 -bottom-px bg-[linear-gradient(to_top,var(--color-ink)_2%,rgb(15_16_20/0.72)_38%,rgb(15_16_20/0.08)_75%)]" />
      <div data-front className="absolute inset-x-0 bottom-0 mx-auto max-w-[84rem] px-4 pb-28 will-change-transform sm:px-6 md:pb-16">
        <TitleArt movie={m} />
        <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold">
          {m.rating && <span className="text-sun">{m.rating} on IMDb</span>}
          {movieFacts(m).map((f) => <span key={f}>{f}</span>)}
        </p>
        <p className="mt-3 line-clamp-3 max-w-[58ch] text-lg leading-relaxed text-pretty">{m.blurb}</p>
        {m.awards && <p className="mt-2 text-mist">{m.awards}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/movies/${m.id}`} className={solid}>See why</Link>
          {m.trailer && <PlayButton item={movieTrailer({ ...m, trailer: m.trailer })} className={outline}>Play trailer</PlayButton>}
        </div>
      </div>
    </>
  );
}
