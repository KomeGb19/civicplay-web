"use client";

import { motion, type HTMLMotionProps, useReducedMotion } from "motion/react";

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Element tag or component to render (e.g. "h2", "p", "div") */
  as?: string | React.ElementType;
  /** Standard HTML id attribute, forwarded when `as` is a real element */
  id?: string;
  /** "scroll" reveals when the element enters the viewport; "mount" animates on load */
  reveal?: "mount" | "scroll";
  /** Only trigger the scroll reveal once (default true) */
  once?: boolean;
  /** Animation start delay in seconds */
  delay?: number;
  /** Animation duration in seconds */
  duration?: number;
  /** Easing function */
  ease?: string;
}

/** Shared transition config for reveal animations. */
export function useRevealTransition({
  delay = 0,
  duration = 0.7,
  ease = "easeOut",
}: {
  delay?: number;
  duration?: number;
  ease?: string;
} = {}) {
  return { duration, delay, ease };
}

/** Base reveal element: handles mount vs scroll reveal and reduced motion preference. */
export function RevealBase({
  children,
  className,
  as = "div",
  id,
  reveal = "scroll",
  once = true,
  delay = 0,
  duration = 0.7,
  ease = "easeOut",
  initial,
  animate,
}: RevealProps & {
  initial?: Record<string, unknown>;
  animate?: Record<string, unknown>;
}) {
  const reduceMotion = useReducedMotion();
  const Tag = as as React.ElementType;

  if (reduceMotion) {
    return <Tag className={className} id={id}>{children}</Tag>;
  }

  const transition = { duration, delay, ease };
  const MotionTag =
    ((motion as unknown) as Record<string, React.ComponentType<any>>)[
      String(as)
    ] || motion.div;

  if (reveal === "mount") {
    return (
      <MotionTag id={id} initial={initial} animate={animate} transition={transition} className={className}>
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      id={id}
      initial={initial}
      whileInView={animate}
      viewport={{ once }}
      transition={transition}
      className={className}
    >
      {children}
    </MotionTag>
  );
}

export type { HTMLMotionProps };
