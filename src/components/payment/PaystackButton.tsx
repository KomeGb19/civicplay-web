"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import Image from "next/image";

export interface PaystackButtonProps {
  amountNaira: number;
  submitting?: boolean;
  onPay: () => void;
  disabled?: boolean;
}

export function PaystackButton({
  amountNaira,
  submitting = false,
  onPay,
  disabled = false,
}: PaystackButtonProps) {
  const [processing, setProcessing] = useState(false);

  const handleClick = () => {
    if (disabled || submitting || processing) return;
    setProcessing(true);
    try {
      onPay();
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={handleClick}
      disabled={disabled || submitting || processing}
      className="w-full flex items-center justify-center rounded-full  bg-[var(--color-green)] px-4 py-8 font-[family-name:var(--font-geist)] text-sm md:text-lg font-bold uppercase tracking-wide text-[var(--color-navy-deep)] shadow-[0_10px_30px_rgba(46,229,157,0.35)] transition hover:bg-green-bright hover:-translate-y-1 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {submitting || processing ? (
        <span className="flex items-center justify-center gap-2">
          <div className="loader size-4" />
        </span>
      ) : (
        <div className="flex justify-evenly items-center gap-2">
          Pay with Paystack
          <Image
            src="/props/paystack.svg"
            width={20}
            height={20}
            alt="Paystack"
          />{" "}
          -{" "}
          {new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(amountNaira)}
        </div>
      )}
    </Button>
  );
}
