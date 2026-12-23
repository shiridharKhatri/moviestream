"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src: string;
  /** Rendered width, so the browser fetches the right size */
  sizes: string;
  className?: string;
  eager?: boolean;
  /** Leave empty where the title is already written next to the picture */
  alt?: string;
  /** The main picture of the page, fetched before anything else */
  first?: boolean;
  /** Shown if the picture can't be loaded at all */
  fallback?: string;
};

/**
 * Artwork from an API. If the resizer can't fetch it, the original is tried
 * straight from its host, then the title stands in.
 */
export function Picture({ src, sizes, className = "", eager, first, alt = "", fallback }: Props) {
  const [tries, setTries] = useState(0);
  if (tries > 1) {
    return (
      <span className="absolute inset-0 grid place-content-center bg-line p-3 text-center text-sm font-bold text-balance text-white">
        {fallback}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={tries === 1}
      draggable={false}
      loading={eager || first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : undefined}
      decoding={eager || first ? "sync" : "async"}
      onError={() => setTries((n) => n + 1)}
      className={`object-cover select-none ${className}`}
    />
  );
}
