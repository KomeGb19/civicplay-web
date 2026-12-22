"use client";

import { RevealBase, RevealProps } from "./_base";

interface SlideRevealProps extends RevealProps {
  /** Direction the content slides in from */
  direction?: "up" | "down" | "left" | "right";
  /** Distance to slide in px */
  distance?: number;
}

/** Slides content in from a direction while fading. Great for cards and side-by-side content. */
export function SlideReveal({
  children,
  className,
  as,
  reveal = "scroll",
  once = true,
  delay = 0,
  duration = 0.7,
  distance = 40,
  direction = "left",
  ease = "easeOut",
}: SlideRevealProps) {
  const offsets: Record<string, { x?: number; y?: number }> = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  };
  const initial = { opacity: 0, ...offsets[direction] };
  const animate = { opacity: 1, x: 0, y: 0 };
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
