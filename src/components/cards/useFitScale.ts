"use client";

import { useEffect, useRef, useState } from "react";

/** Scales a fixed-size stage down (or up to `max`) to fit its container's width. */
export function useFitScale(stageWidth: number, max = 1.4) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.min(max, w / stageWidth));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [stageWidth, max]);

  return { ref, scale };
}
