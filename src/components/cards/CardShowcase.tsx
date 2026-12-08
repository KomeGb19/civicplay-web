"use client";

import { useEffect, useRef, useState } from "react";
import { CardGame3D } from "@/components/cards/CardGame3D";

/**
 * Plays the open-the-box animation once when it scrolls into view.
 * Tilts with the pointer. Click or tap to replay.
 */
export function CardShowcase({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const [t, setT] = useState(0);

  const play = () => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const duration = 2800;
    const tick = (now: number) => {
      const x = Math.min(1, (now - start) / duration);
      setT(x);
      if (x < 1) raf.current = requestAnimationFrame(tick);
    };
    setT(0);
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(1);
      return;
    }

    let started = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          play();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      onClick={play}
      title="Click to replay"
      style={{ cursor: "pointer" }}
    >
      <CardGame3D t={t} interactive />
    </div>
  );
}
