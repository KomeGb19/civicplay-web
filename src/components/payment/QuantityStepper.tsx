"use client";

import { Minus, Plus } from "lucide-react";

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  disabled = false,
}: QuantityStepperProps) {
  const handleDecrement = () => {
    if (disabled || value <= min) return;
    onChange(value - step);
  };

  const handleIncrement = () => {
    if (disabled || value >= max) return;
    onChange(value + step);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseInt(e.target.value, 10);
    if (Number.isNaN(parsed)) return;
    onChange(Math.min(max, Math.max(min, parsed)));
  };

  return (
    <div
      className="flex items-center gap-1.5 rounded-xl bg-navy-deep/40 border border-cream/10 px-2 py-1.5"
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-deep/20 text-cream hover:bg-navy-deep/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <input
        type="text"
        readOnly
        value={String(value)}
        className="flex-1 w-12 text-center text-cream font-[family-name:var(--font-cal)] font-semibold bg-transparent outline-none"
      />
      <button
        type="button"
        onClick={handleIncrement}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-deep/20 text-cream hover:bg-navy-deep/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
