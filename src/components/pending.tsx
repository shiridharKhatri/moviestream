"use client";

import { useLinkStatus } from "next/link";
import { useFormStatus } from "react-dom";
import { Search } from "./icons";

/** Fades a filter chip's label while its results load. */
export function ChipLabel({ children }: { children: string }) {
  const { pending } = useLinkStatus();
  return <span className={pending ? "animate-pulse" : undefined}>{children}</span>;
}

export function SearchSubmit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-sun px-5 font-bold text-ink hover:bg-white disabled:opacity-60"
    >
      <Search />
      {pending ? "Searching" : "Search"}
    </button>
  );
}
