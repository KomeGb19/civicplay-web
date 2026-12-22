"use client";

import { RevealBase, RevealProps } from "./_base";

/** Fades content in while sliding it up from below. Best for headings and paragraphs. */
export function FadeUp({
  children,
  className,
  as,
  reveal = "scroll",
  once = true,
  delay = 0,
  duration = 0.7,
  distance = 24,
  ease = "easeOut",
}: RevealProps & { distance?: number }) {
  const initial = { opacity: 0, y: distance };
  const animate = { opacity: 1, y: 0 };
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
