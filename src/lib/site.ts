import type { Metadata } from "next";

export const NAME = "Moviestream";

/**
 * The public address, used in canonical links, the sitemap and share images.
 * Set SITE_URL when you deploy. Vercel fills in its own address by itself.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.SITE_URL || (vercel ? `https://${vercel}` : `http://localhost:${process.env.PORT || 3000}`)).replace(/\/+$/, "");

export const absolute = (path: string) => new URL(path, `${SITE_URL}/`).toString();

/** "Slice of Life" is slice-of-life in an address. */
export const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
export const fromSlug = (names: readonly string[], s: string) => names.find((n) => slug(n) === s);

/** Ends on a full sentence when it can, otherwise on a whole word. */
export function snippet(text: string, max = 155) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const sentences = /^.*[.!?](?=\s)/.exec(flat.slice(0, max + 1))?.[0];
  if (sentences && sentences.length >= 80) return sentences;
  return `${flat.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:.]+$/, "")}…`;
}

/** Google cuts titles at about 60 letters, so a long name goes without the extra words. */
export const titled = (name: string, extra: string) => (`${name}: ${extra}`.length <= 62 ? `${name}: ${extra}` : name);

/** Remote art resized to a share-card width, because the originals are about 1 MB. */
export const shareArt = (url: string) => `/_next/image?url=${encodeURIComponent(url)}&w=1200&q=75`;

type Page = {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
  type?: "website" | "video.movie" | "video.tv_show";
  /** False for search results and other views that shouldn't be in Google */
  index?: boolean;
};

export function pageMeta({ title, description, path, image, type = "website", index = true }: Page): Metadata {
  const images = [image ?? { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Movie, anime and book covers around the words: Your next obsession is in here" }];
  return {
    title: { absolute: title.length <= 48 ? `${title} | ${NAME}` : title },
    description,
    // A noindex page gets no canonical, since the two signals contradict each other
    alternates: index ? { canonical: path } : undefined,
    robots: index ? undefined : { index: false, follow: true },
    openGraph: { title, description, url: path, siteName: NAME, locale: "en_US", type, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
