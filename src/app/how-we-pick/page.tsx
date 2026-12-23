import type { Metadata } from "next";
import Link from "next/link";
import { Stage } from "@/components/stage";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "How We Pick Movies, Anime and Books",
  description: "The exact rules behind every Moviestream list: which ratings we use, the score a title needs, what we leave out and how often the lists change.",
  path: "/how-we-pick",
});

const link = "font-semibold text-white underline underline-offset-4 hover:text-sun";
const sections = [
  {
    title: "Movies",
    text: (
      <>
        <p>We start from the most popular films on Cinemeta, an open movie database. To reach our main list a film needs 7.9 or more on IMDb. A single genre needs 7 or more, because some genres, horror above all, are rated harder than others.</p>
        <p>A high score isn’t enough on its own, since a new release can score well on very few votes. So each film also needs an Oscar win or nomination, or at least eight awards. The highest rated comes first. See <Link href="/movies" className={link}>the best movies</Link>.</p>
      </>
    ),
  },
  {
    title: "Anime",
    text: (
      <>
        <p>Scores and popularity come from AniList, where fans track and rate what they watch. You can sort any genre by popularity, by rating or by release date. Adult and ecchi titles are left out.</p>
        <p>Where a show has official streams, we link to them. What’s available depends on your country. See <Link href="/anime" className={link}>the best anime</Link>.</p>
      </>
    ),
  },
  {
    title: "Books",
    text: (
      <>
        <p>Ratings come from readers on Open Library, part of the Internet Archive. A book needs at least 40 ratings to appear, and at least 200 to reach the all-time list. We keep one book per author, so a long series can’t fill a whole shelf.</p>
        <p>Genre labels on Open Library are added by volunteers, so now and then a book lands on an odd shelf. See <Link href="/books" className={link}>the best books</Link>.</p>
      </>
    ),
  },
  {
    title: "Moods",
    text: (
      <p>Each mood on the <Link href="/" className={link}>home page</Link> starts from one genre, then removes others that would spoil it. A laugh-out-loud night leaves out crime and war films, even funny ones. You get one movie, one anime and one book, each from the ten that fit best.</p>
    ),
  },
  {
    title: "How often it changes",
    text: <p>Movie and book lists refresh about once a day, and anime about once an hour. The films on the home page change daily.</p>,
  },
];

export default function HowWePick() {
  return (
    <main>
      <Stage className="mx-auto max-w-[84rem] px-4 pt-32 sm:px-6 sm:pt-44">
        <h1 data-lines className="max-w-[14ch] text-[clamp(2.8rem,8vw,7rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">How we pick</h1>
        <p className="mt-8 max-w-[52ch] text-xl leading-relaxed">Every list here follows fixed rules. The order comes from what viewers and readers rate highly or watch most, never from our own opinion. These are the rules.</p>
        <div data-rise-group className="mt-20">
          {sections.map((s) => (
            <section key={s.title} data-rise className="grid gap-x-16 gap-y-4 border-t border-line py-12 md:grid-cols-[1fr_2fr]">
              <h2 className="text-3xl font-extrabold tracking-tight">{s.title}</h2>
              <div className="max-w-[62ch] space-y-4 text-lg leading-relaxed text-mist">{s.text}</div>
            </section>
          ))}
        </div>
      </Stage>
    </main>
  );
}
