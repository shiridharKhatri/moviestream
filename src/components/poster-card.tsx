import Link from "next/link";
import { ViewTransition } from "react";
import type { Pick } from "@/lib/moods";
import { Picture } from "./picture";

/** One poster. On the way to its own page the artwork flies into place. */
export function PosterCard({ pick, className = "", morph = true, sizes = "(max-width: 640px) 45vw, 260px" }: { pick: Pick; className?: string; morph?: boolean; sizes?: string }) {
  const art = (
    <span data-tilt className="relative block aspect-[2/3] overflow-hidden rounded-2xl bg-card">
      <Picture src={pick.image} sizes={sizes} fallback={pick.title} />
    </span>
  );
  return (
    <li className={className}>
      <Link href={pick.href} className="group block rounded-2xl">
        {morph ? (
          <ViewTransition name={`art-${pick.id}`} share="morph" default="none">{art}</ViewTransition>
        ) : art}
        <span className="mt-3.5 line-clamp-2 leading-snug font-bold group-hover:text-sun">{pick.title}</span>
        <span className="mt-1 block text-sm text-mist">{pick.note}</span>
        {pick.why && <span className="mt-0.5 block text-sm font-semibold text-sun">{pick.why}</span>}
      </Link>
    </li>
  );
}
