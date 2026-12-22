"use client";

import { RevealBase, RevealProps } from "./_base";

/** Scales content up slightly while fading in. Best for featured cards and CTAs. */
export function ScaleReveal({
  children,
  className,
  as,
  reveal = "scroll",
  once = true,
  delay = 0,
  duration = 0.7,
  from = 0.92,
  ease = "easeOut",
}: RevealProps & { from?: number }) {
  const initial = { opacity: 0, scale: from };
  const animate = { opacity: 1, scale: 1 };
  return (
    <RevealBase
      as={as}
      children={children}
      className={className}
      reveal={reveal}
      once={once}
      delay={delay}
      duration={duration}
      ease={ease}
      initial={initial}
      animate={animate}
    />
  );
}
