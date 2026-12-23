import { Suspense } from "react";
import { animeRow } from "@/lib/anilist";
import { animePick } from "@/lib/picks";
import { PosterCard } from "./poster-card";
import { Rail } from "./rail";

type Props = { title: string; row: Parameters<typeof animeRow>[0]; href?: string };
export const railCard = "w-38 shrink-0 snap-start sm:w-50";

/** Each row loads by itself, and a row AniList can't deliver is left out. */
export const AnimeRail = (props: Props) => (
  <Suspense fallback={<div className="h-[26rem]" />}>
    <Loaded {...props} />
  </Suspense>
);

async function Loaded({ title, row, href }: Props) {
  const res = await animeRow(row);
  if (!res.ok || !res.data.length) return null;
  return (
    <Rail title={title} href={href}>
      {/* A show can sit in several rows, and two morph names can't share a page */}
      {res.data.map((a) => <PosterCard key={a.id} pick={animePick(a)} className={railCard} morph={row === "trending"} />)}
    </Rail>
  );
}
