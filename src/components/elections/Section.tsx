import type { ReactNode } from "react";
import { FadeUp } from "@/components/animation";

export const cardClass =
  "rounded-2xl border border-cream/10 bg-navy-deep/70 p-5 backdrop-blur-md sm:p-6";

type SectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
  /** "scroll" (default) reveals on entering the viewport; "mount" animates on load */
  reveal?: "mount" | "scroll";
  revealDelay?: number;
};

export function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
  reveal = "scroll",
  revealDelay = 0,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mt-20 scroll-mt-24"
    >
      <FadeUp
        as="p"
        reveal={reveal}
        once
        delay={revealDelay}
        duration={0.7}
        className="text-xs font-bold uppercase tracking-[0.2em] text-green"
      >
        {eyebrow}
      </FadeUp>
      <FadeUp
        as="h2"
        id={`${id}-title`}
        reveal={reveal}
        once
        delay={revealDelay + 0.1}
        duration={0.7}
        className="mt-2 font-display text-3xl font-bold text-balance sm:text-4xl"
      >
        {title}
      </FadeUp>
      {intro ? (
        <FadeUp
          as="p"
          reveal={reveal}
          once
          delay={revealDelay + 0.2}
          duration={0.7}
          className="mt-3 max-w-2xl text-cream/85"
        >
          {intro}
        </FadeUp>
      ) : null}
      <FadeUp
        reveal={reveal}
        once
        delay={revealDelay + 0.3}
        duration={0.7}
        className="mt-8"
      >
        {children}
      </FadeUp>
    </section>
  );
}
