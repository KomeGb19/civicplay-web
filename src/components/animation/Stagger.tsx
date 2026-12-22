"use client";

import { motion, useReducedMotion } from "motion/react";
import { Children, ReactNode, isValidElement } from "react";
import { RevealProps } from "./_base";

interface StaggerProps extends RevealProps {
  /** Delay between each revealed child in seconds */
  stagger?: number;
}

/** Staggers the reveal of direct children. Best for lists, grids and feature rows.
 *  Each child is wrapped in a motion element so its entrance is timed with `stagger`. */
export function Stagger({
  children,
  className,
  reveal = "scroll",
  once = true,
  delay = 0,
  duration = 0.6,
  stagger = 0.1,
  ease = "easeOut",
}: StaggerProps) {
  const reduceMotion = useReducedMotion();

  const itemVariants: any = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration, ease } },
  };
  const containerVariants: any = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };

  const wrap = (node: ReactNode, index: number) => {
    if (!isValidElement(node)) return node;
    return (
      <motion.div
        key={index}
        variants={itemVariants}
        initial="hidden"
        animate="show"
      >
        {node}
      </motion.div>
    );
  };

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const mapped = Children.map(children, wrap);

  if (reveal === "mount") {
    return (
      <motion.div
        initial="hidden"
        animate="show"
        variants={containerVariants}
        className={className}
      >
        {mapped}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once }}
      variants={containerVariants}
      className={className}
    >
      {mapped}
    </motion.div>
  );
}

export default Stagger;
