import type { NextConfig } from "next";

/**
 * Crawlers and link previews that get the whole page at once, with its title and
 * description in the head. Visitors get it streamed. The first line is Next's own list.
 */
const crawlers = new RegExp(
  "[\\w-]-Google|Google-[\\w-]|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight" +
    "|Googlebot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|Claude-SearchBot|PerplexityBot|Perplexity-User|CCBot|Amazonbot|meta-externalagent|TelegramBot|Pinterest",
  "i",
);

const nextConfig: NextConfig = {
  htmlLimitedBots: crawlers,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Every picture comes from the APIs. Next resizes them and serves WebP.
    remotePatterns: [
      { protocol: "https", hostname: "images.metahub.space", pathname: "/**", search: "" },
      { protocol: "https", hostname: "s4.anilist.co", pathname: "/file/anilistcdn/**", search: "" },
      { protocol: "https", hostname: "covers.openlibrary.org", pathname: "/b/id/**", search: "" },
    ],
    deviceSizes: [420, 640, 828, 1200, 1920],
    imageSizes: [96, 180, 260, 340],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
