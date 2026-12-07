"use client";

import { Suspense, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DonateCardModal } from "@/components/landing/DonateCardModal";

/**
 * Opens the donate card whenever the URL has ?donate=1 (or ?donate=true).
 * Closing it removes the parameter, so a refresh doesn't reopen the card.
 */
function PaymentFromUrl() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const flag = params.get("payment");
  const open = flag === "1" || flag === "true";

  const close = useCallback(() => {
    const next = new URLSearchParams(params.toString());
    next.delete("payment");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [params, pathname, router]);

  return <DonateCardModal open={open} onClose={close} />;
}

export function PaymentDeepLink() {
  return (
    <Suspense fallback={null}>
      <PaymentFromUrl />
    </Suspense>
  );
}
