import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[60svh] max-w-xl place-content-center px-4 text-center">
      <h1 className="text-4xl font-extrabold">This page isn’t showing</h1>
      <p className="mt-3 text-lg text-mist">The title may have moved, or the link is wrong.</p>
      <Link href="/" className="mx-auto mt-7 grid h-12 place-items-center rounded-full bg-sun px-7 font-bold text-ink hover:bg-white">
        Find something to watch
      </Link>
    </main>
  );
}
