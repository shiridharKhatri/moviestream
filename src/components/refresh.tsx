"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/motion";

/** Re-measures scroll scenes when streamed content changes the page height. */
export function RefreshOnGrowth() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let height = document.body.offsetHeight;
    const watch = new ResizeObserver(() => {
      if (Math.abs(document.body.offsetHeight - height) < 2) return;
      height = document.body.offsetHeight;
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    watch.observe(document.body);
    return () => {
      clearTimeout(timer);
      watch.disconnect();
    };
  }, []);
  return null;
}
