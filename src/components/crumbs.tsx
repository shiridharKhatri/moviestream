import Link from "next/link";
import { crumbSchema, type Crumb } from "@/lib/schema";
import { JsonLd } from "./json-ld";

/** Where this page sits. The last entry is the page itself. */
export function Crumbs({ trail, className = "" }: { trail: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <JsonLd data={crumbSchema(trail)} />
      <ol className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-mist">
        {trail.map((c, i) => {
          const here = i === trail.length - 1;
          return (
            <li key={c.path} className="flex items-center gap-2">
              {here ? <span aria-current="page" className="text-white">{c.name}</span> : <Link href={c.path} className="py-1 underline-offset-4 hover:text-sun hover:underline">{c.name}</Link>}
              {!here && <span aria-hidden>/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
