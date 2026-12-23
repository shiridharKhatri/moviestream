/** What the pop-up trailer player needs. */
export type Playable = { title: string; youtube: string; credit: { label: string; href: string } };

export const animeTrailer = (a: { id: number; title: string; trailer: string }): Playable => ({
  title: a.title,
  youtube: a.trailer,
  credit: { label: "AniList", href: `https://anilist.co/anime/${a.id}` },
});
export const movieTrailer = (m: { id: string; title: string; trailer: string }): Playable => ({
  title: m.title,
  youtube: m.trailer,
  credit: { label: "IMDb", href: `https://www.imdb.com/title/${m.id}/` },
});
