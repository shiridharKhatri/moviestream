import type { ReactNode } from "react";
import { Picture } from "./picture";
import { Stage } from "./stage";

/** Full-bleed opening image that sinks slower than the words in front of it. */
export function Lead({ image, soft, children }: { image: string; soft?: boolean; children: ReactNode }) {
  return (
    <Stage>
      <div data-frame className="relative flex h-[min(92svh,60rem)] min-h-[36rem] items-end overflow-hidden">
        <div data-sink="22" className="absolute inset-0 will-change-transform">
          <div className="zoom absolute inset-0">
            <Picture src={image} sizes="100vw" first className={soft ? "scale-125 blur-2xl" : "object-[50%_22%]"} />
          </div>
        </div>
        <div className="absolute inset-0 -bottom-px bg-[linear-gradient(to_top,var(--color-ink)_3%,rgb(15_16_20/0.7)_40%,rgb(15_16_20/0.1)_78%)]" />
        <div data-sink="-14" className="relative mx-auto w-full max-w-[84rem] px-4 pb-14 sm:px-6">{children}</div>
      </div>
    </Stage>
  );
}
