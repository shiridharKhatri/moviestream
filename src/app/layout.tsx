import type { Metadata, Viewport } from "next";
import { Literata, Urbanist } from "next/font/google";
import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";
import { TheaterProvider } from "@/components/player";
import { RefreshOnGrowth } from "@/components/refresh";
import { NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
});

/** Only the book uses this, so it isn't preloaded everywhere. */
const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
  style: ["normal", "italic"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: NAME, template: `%s | ${NAME}` },
  applicationName: NAME,
  // Lets Google show large previews of the artwork
  robots: { "max-image-preview": "large" },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
};

export const viewport: Viewport = { themeColor: "#0f1014", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${urbanist.variable} ${literata.variable} antialiased`}>
      <body className="font-sans">
        <TheaterProvider>
          <Nav />
          {children}
          <Footer />
        </TheaterProvider>
        <RefreshOnGrowth />
      </body>
    </html>
  );
}
