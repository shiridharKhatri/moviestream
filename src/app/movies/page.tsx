import type { Metadata } from "next";
import { Suspense } from "react";
import { MovieBrowse } from "@/components/movie-browse";
import { PageLoading } from "@/components/page-loading";
import { one, type Params } from "@/lib/params";
import { pageMeta } from "@/lib/site";

const search = async (params: Promise<Params>) => one(await params, "q").slice(0, 80);

export async function generateMetadata({ searchParams }: PageProps<"/movies">): Promise<Metadata> {
  const q = await search(searchParams);
  return pageMeta({
    title: q ? `Movies matching “${q}”` : "Best Movies to Watch, Ranked by Rating",
    description: "The best movies to watch, ranked by IMDb rating and backed by awards. Read why each one is worth it, watch the trailer and find where to stream it.",
    path: "/movies",
    index: !q,
  });
}

export default function MoviesPage({ searchParams }: PageProps<"/movies">) {
  return (
    <main>
      <Suspense fallback={<PageLoading />}>
        <Browse searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Browse({ searchParams }: { searchParams: Promise<Params> }) {
  return <MovieBrowse q={await search(searchParams)} />;
}
