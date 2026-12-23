import Link from "next/link";

/** A short introduction under a list's heading. */
export const Guide = ({ children }: { children: string }) => (
  <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-mist text-pretty">
    {children}{" "}
    <Link href="/how-we-pick" className="font-semibold whitespace-nowrap text-white underline underline-offset-4 hover:text-sun">How we pick</Link>
  </p>
);
