import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

/** Everyone is welcome, AI search included. Only the data endpoints are off limits. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: absolute("/sitemap.xml") };
}
