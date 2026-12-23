import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Library } from "@/components/book/library";
import { shelfPath, shelves, type Shelf } from "@/lib/books";
import { bookGuides } from "@/lib/guides";
import { pageMeta, snippet } from "@/lib/site";

type Props = PageProps<"/books/[shelf]">;

/** The all-time best shelf is /books itself. */
const own = (Object.keys(shelves) as Shelf[]).filter((s) => s !== "best");
export const generateStaticParams = () => own.map((shelf) => ({ shelf }));

async function read(params: Props["params"]): Promise<Shelf> {
  const { shelf } = await params;
  return own.find((s) => s === shelf) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const shelf = await read(params);
  const words = shelves[shelf].books.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  return pageMeta({ title: `Best ${words}, Rated by Readers`, description: snippet(`The best ${shelves[shelf].books}, rated by readers. ${bookGuides[shelf]}`), path: shelfPath(shelf) });
}

/** Every shelf is built ahead of time, so there is nothing to wait for or stream. */
export const instant = false;

export default async function ShelfPage({ params }: Props) {
  return <Library shelf={await read(params)} />;
}
