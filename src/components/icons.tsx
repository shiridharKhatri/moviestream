import type { SVGProps } from "react";

const Svg = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    {...props}
  />
);

export const Search = () => (
  <Svg><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></Svg>
);
export const Close = () => (
  <Svg><path d="M6 6l12 12M18 6 6 18" /></Svg>
);
export const ArrowRight = () => (
  <Svg><path d="M4 12h16m-6-6 6 6-6 6" /></Svg>
);
export const ArrowUpRight = () => (
  <Svg><path d="M7 17 17 7M8.5 7H17v8.5" /></Svg>
);
export const Clock = () => (
  <Svg><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
);
export const Calendar = () => (
  <Svg><rect x="4" y="5.5" width="16" height="14.5" rx="3" /><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4" /></Svg>
);
export const Voice = () => (
  <Svg><path d="M5 10v4M8.5 7.5v9M12 4.5v15M15.5 7.5v9M19 10v4" /></Svg>
);
