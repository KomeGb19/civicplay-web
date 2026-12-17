import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentApp } from "@/components/payment/PaymentApp";

export const metadata: Metadata = {
  title: "Order Civic Play Card Packs",
  description:
    "Buy the Civic Play civic education card game — decks for classrooms, clubs and game nights. Pay securely with Paystack.",
};

export default function PaymentPage() {
  return (
    <Suspense fallback={null}>
      <PaymentApp />
    </Suspense>
  );
}
