"use client";

import type { CardPack, PackId } from "./packs";
import { Star } from "lucide-react";
import { formatNaira } from "./packs";
import { QuantityStepper } from "./QuantityStepper";

interface CardPackProps {
  pack: CardPack;
  quantity: number;
  onQuantityChange: (packId: PackId, quantity: number) => void;
  featured?: boolean;
}

export function CardPack({
  pack,
  quantity,
  onQuantityChange,
  featured = false,
}: CardPackProps) {
  const subtotal = pack.priceNaira * quantity;
  const borderColor = featured
    ? "border-[var(--color-green)]"
    : "border-[var(--color-green)]/30";
  const shadow = featured
    ? "shadow-[0_0_0_1px_var(--color-green)] shadow-[0_20px_40px_rgba(46,229,157,0.15)]"
    : "shadow-[0_20px_40px_rgba(0,0,0,0.35)]";

  return (
    <article
      className={[
        "relative flex flex-col h-full rounded-2xl  overflow-hidden p-6 bg-[var(--color-green)]/50 backdrop-blur-md transition-all hover:bg-[var(--color-green)]/20 hover:scale-105 duration-500",
        borderColor,
        shadow,
      ].join(" ")}
    >
      {/* subtle grain texture clipped to the card's rounded corners */}
      <div
        className="absolute inset-0 pointer-events-none z-[-1] opacity-50"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.8'/%3E%3C/svg%3E")`,
        }}
        aria-hidden
      />
      {pack.label && (
        <span className="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/30 text-[var(--color-gold)] text-[10px] font-[family-name:var(--font-cal)] font-bold uppercase tracking-wider">
          <Star className="h-3 w-3 fill-[var(--color-gold)]" aria-hidden />
          {pack.label}
        </span>
      )}

      <div className="mt-4 mb-3">
        {pack.decks === 1 ? (
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-green)]">
            {pack.decks} deck
          </span>
        ) : (
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-green)]">
            {pack.decks} decks
          </span>
        )}
      </div>

      <h3 className="font-display text-xl font-bold text-cream mb-1">
        {pack.name}
      </h3>
      {pack.description && (
        <p className="text-sm text-cream/70 leading-relaxed mb-4">
          {pack.description}
        </p>
      )}

      <div className="flex items-baseline gap-2 mb-5">
        <span className="font-display text-2xl font-bold text-[var(--color-cream)]">
          {formatNaira(pack.priceKobo)}
        </span>
        <span className="text-sm text-cream-muted">per pack</span>
      </div>

      <div className="mb-4">
        <span className="block text-xs font-bold uppercase tracking-[0.2em] text-cream-muted mb-2">
          Quantity
        </span>
        <QuantityStepper
          value={quantity}
          onChange={(v) => onQuantityChange(pack.id, v)}
        />
      </div>

      {quantity > 0 && (
        <div className="mt-auto pt-4 border-t border-cream/10 flex items-baseline gap-2">
          <span className="font-cal text-sm text-cream/80">Subtotal</span>
          <span className="font-display text-sm font-bold text-[var(--color-green)]">
            {formatNaira(subtotal * 100)}
          </span>
        </div>
      )}
    </article>
  );
}
