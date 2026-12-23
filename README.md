# Moviestream

A recommendation site for the best movies, anime and books. It doesn't stream anything. It helps you decide what to watch or read next, then points you to where you can find it.

![Moviestream home page](src/app/opengraph-image.jpg)

## What it does

- **Pick by mood.** Choose how you feel and get one movie, one anime and one book.
- **Ranked lists.** Movies, anime and books by genre, each following [fixed rules](src/app/how-we-pick/page.tsx).
- **Title pages.** Ratings, cast, trailers and official places to watch.
- **A real book.** The books page is a volume you page through by dragging, tapping or using the keyboard.
- **Scroll animation.** Built with GSAP. Visitors who ask for reduced motion get a still version.

## Run it

You need Node.js 20.9 or newer. No API keys are needed.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds for production |
| `npm start` | Runs the production build |
| `npm run lint` | Checks the code |

## Settings

All optional while developing. Copy `.env.example` to `.env.local` to set them.

| Name | What it's for |
| --- | --- |
| `SITE_URL` | Your public address. Canonical links, the sitemap and share images use it, so set it before you deploy. On Vercel it falls back to your project's production address. |
| `GOOGLE_SITE_VERIFICATION` | The code from Google Search Console |
| `BING_SITE_VERIFICATION` | The code from Bing Webmaster Tools |

After deploying, submit `/sitemap.xml` in Google Search Console.

## Where the data comes from

| Section | Source |
| --- | --- |
| Movies | [Cinemeta](https://v3-cinemeta.strem.io/manifest.json), with IMDb ratings |
| Anime | [AniList](https://anilist.co) |
| Books | [Open Library](https://openlibrary.org) |

Answers are cached. If a service stops answering, the site shows the last good answer it has. Posters, covers and trailers belong to their owners.

## Built with

Next.js 16, React 19, Tailwind CSS 4, GSAP and TypeScript.
