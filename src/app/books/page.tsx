import type { Metadata } from "next";
import { Library } from "@/components/book/library";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Best Books to Read, Rated by Readers",
  description: "The best novels of all time by reader rating, bound in a book you can page through. Then browse science fiction, fantasy, mystery, romance and more.",
  path: "/books",
});

export default function BooksPage() {
  return <Library shelf="best" />;
}
