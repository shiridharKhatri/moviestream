"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
// Phone address bars resize the page constantly. Don't re-measure for that.
ScrollTrigger.config({ ignoreMobileResize: true });

/** Every scroll scene sits behind this, so reduced motion gets a still page. */
export const MOVES = "(prefers-reduced-motion: no-preference)";
export const FINE = "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
