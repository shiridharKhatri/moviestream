"use client";

import type { ReactNode } from "react";
import type { Playable } from "@/lib/playable";
import { useTheater } from "./player";

/** Lets server-rendered pages open the player. */
export function PlayButton({ item, label, className, children }: { item: Playable; label?: string; className?: string; children: ReactNode }) {
  const { play } = useTheater();
  return (
    <button type="button" aria-label={label} onClick={() => play(item)} className={className}>
      {children}
    </button>
  );
}
