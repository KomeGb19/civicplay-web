"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Handles the shareable payment link: civicplay.ng/payment
 * When the URL carries ?payment=1, navigate to the card-pack order page so the
 * order summary can open there. Closing the order summary strips the param so
 * a refresh doesn't reopen it (handled by the payment page itself).
 */
export function PaymentDeepLink() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const flag = params.get("payment");
    if ((flag === "1" || flag === "true") && pathname !== "/payment") {
      router.replace("/payment?payment=1", { scroll: false });
    }
  }, [params, pathname, router]);

  return null;
}
