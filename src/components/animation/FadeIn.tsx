"use client";

import { RevealBase, RevealProps } from "./_base";

/** Fades content in place without moving it. Best for subtle background panels. */
export function FadeIn({
  children,
  className,
  as,
  reveal = "scroll",
  once = true,
  delay = 0,
  duration = 0.7,
  ease = "easeOut",
}: RevealProps) {
  const initial = { opacity: 0 };
  const animate = { opacity: 1 };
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
