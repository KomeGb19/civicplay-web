"use client";

import { CardGame3D } from "@/components/cards/CardGame3D";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * The card game for the landing page's scroll parallax.
 * Sits above the character and fades in and out with the "cards" chapter.
 *
 * `progress` is the master scroll progress (0 to 1). The chapter runs from
 * 0.60 to 0.76: the box opens and the cards fan out as you scroll into it.
 */
export function CardGameParallax({ progress }: { progress: number }) {
  const p = clamp01(progress);

  const t = clamp01((p - 0.575) / 0.12);
  const visible = clamp01((p - 0.57) / 0.04) * (1 - clamp01((p - 0.76) / 0.04));

  // Don't keep 3D layers alive when they can't be seen
  if (visible <= 0.01) return null;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-[3%] z-[15] flex justify-center"
      style={{
        opacity: visible,
        transform: `translateY(${(1 - visible) * 70}px)`,
      }}
    >
      <div style={{ width: "min(94vw, 56vh)" }}>
        <CardGame3D t={t} />
      </div>
    </div>
  );
}
