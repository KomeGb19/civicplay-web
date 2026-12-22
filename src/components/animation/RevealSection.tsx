"use client";

import { FadeUp, TextReveal } from "./index";
import { RevealProps } from "./_base";

interface RevealSectionProps extends RevealProps {
  /** Small eyebrow label above the title */
  eyebrow?: string;
  /** Section heading */
  title?: string;
  /** Heading tag (default h2) */
  titleTag?: "h1" | "h2" | "h3" | "h4";
  /** Optional lead paragraph under the title */
  intro?: string;
  /** Extra delay applied to children relative to the title */
  childDelay?: number;
}

/** A section that reveals its eyebrow, title, intro and children in sequence. */
export function RevealSection({
  children,
  className,
  eyebrow,
  title,
  titleTag = "h2",
  intro,
  reveal = "scroll",
  once = true,
  delay = 0,
  duration = 0.7,
  childDelay = 0.15,
  ...rest
}: RevealSectionProps) {
  const TitleTag = (titleTag as React.ElementType) || "h2";

  return (
    <section className={className}>
      {eyebrow && (
        <TextReveal
          reveal={reveal}
          once={once}
          delay={delay}
          duration={duration}
          className="text-xs font-bold uppercase tracking-[0.2em] text-green block mb-2"
        >
          {eyebrow}
        </TextReveal>
      )}
      {title && (
        <FadeUp
          as={TitleTag}
          reveal={reveal}
          once={once}
          delay={delay}
          duration={duration}
          className="font-display text-3xl font-bold text-cream mb-4 sm:text-4xl"
        >
          {title}
        </FadeUp>
      )}
      {intro && (
        <FadeUp
          as="p"
          reveal={reveal}
          once={once}
          delay={delay + childDelay}
          duration={duration}
          className="text-lg leading-relaxed text-cream/90 mb-8 max-w-2xl"
        >
          {intro}
        </FadeUp>
      )}
      <FadeUp
        reveal={reveal}
        once={once}
        delay={delay + childDelay * 2}
        duration={duration}
        {...rest}
      >
        {children}
      </FadeUp>
    </section>
  );
}
