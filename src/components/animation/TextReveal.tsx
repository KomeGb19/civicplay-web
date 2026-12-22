"use client";

import { motion, useReducedMotion } from "motion/react";
import { RevealBase, RevealProps } from "./_base";

interface TextRevealProps extends RevealProps {
  /** How to split the text: "words" (default) or "none" */
  split?: "words" | "none";
  /** Delay between revealed words in seconds */
  stagger?: number;
}

/** Reveals text word-by-word with a gentle upward drift. Best for headlines and eyebrow text. */
export function TextReveal({
  children,
  className,
  reveal = "scroll",
  once = true,
  delay = 0,
  duration = 0.6,
  stagger = 0.05,
  ease = "easeOut",
  split = "words",
}: TextRevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion || split === "none") {
    return <RevealBase
      children={children}
      className={className}
      reveal={reveal}
      once={once}
      delay={delay}
      duration={duration}
      ease={ease}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    />;
  }

  const text = typeof children === "string" ? children : String(children ?? "");
  if (!text.trim()) {
    return <div className={className}>{children}</div>;
  }

  const itemVariants: any = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration, ease } },
  };

  const words = text.split(" ");
  const items = words.map((word, i) => (
    <motion.span
      key={i}
      variants={itemVariants}
    >
      {word}
      {i < words.length - 1 && " "}
    </motion.span>
  ));

  const containerVariants: any = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };

  const common = {
    variants: containerVariants,
    className,
  };

  if (reveal === "mount") {
    return (
      <motion.div initial="hidden" animate="show" {...common}>
        {items}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once }}
      {...common}
    >
      {items}
    </motion.div>
  );
}
