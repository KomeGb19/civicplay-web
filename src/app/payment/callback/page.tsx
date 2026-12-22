import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { PaymentShell } from "@/components/payment/PaymentShell";
import { connectDb } from "@/lib/db";
import { verifyTransaction } from "@/lib/paystack";
import { pickReference } from "@/lib/payment-ref";
import { Payment } from "@/models/Payment";

export const metadata: Metadata = {
  title: "Payment Status | Civic Play",
  description: "Your Civic Play card pack order payment result.",
  robots: { index: false },
};

// Always verify against Paystack; never serve a cached result.
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Outcome = "success" | "failed" | "pending";

const SUCCESS = {
  outcome: "success" as const,
  message: "Payment successful! Your order is confirmed.",
};

async function resolvePayment(
  reference: string,
): Promise<{ outcome: Outcome; message: string }> {
  try {
    await connectDb();

    const order = await Payment.findOne({ reference }).lean();
    if (!order) {
      return {
        outcome: "failed",
        message: "We couldn’t find an order for this reference.",
      };
    }

    // Already confirmed: the page was refreshed, or the webhook got there first.
    if (order.status === "success") return SUCCESS;

    const verified = await verifyTransaction(reference);

    if (verified.status === "success") {
      // The amount Paystack took must match the order we created.
      if (
        verified.amount !== order.amountKobo ||
        verified.currency !== order.currency
      ) {
        console.error("payment amount mismatch", {
          reference,
          expected: order.amountKobo,
          received: verified.amount,
          currency: verified.currency,
        });
        return {
          outcome: "pending",
          message:
            "We received your payment but need to review it. Please contact support with your reference.",
        };
      }

      await Payment.updateOne(
        { reference, status: { $ne: "success" } },
        {
          $set: {
            status: "success",
            paidAt: verified.paid_at ? new Date(verified.paid_at) : new Date(),
          },
        },
      );
      return SUCCESS;
    }

    if (verified.status === "failed" || verified.status === "abandoned") {
      await Payment.updateOne(
        { reference, status: "pending" },
        { $set: { status: verified.status } },
      );
      return {
        outcome: "failed",
        message: `Payment not completed: ${verified.gateway_response || "no reason given"}.`,
      };
    }

    // ongoing, pending, processing, queued
    return {
      outcome: "pending",
      message:
        "Your payment is still being processed. Refresh this page in a minute.",
    };
  } catch (error) {
    console.error("payment verify failed:", error);
    return {
      outcome: "failed",
      message:
        "We couldn’t verify your payment right now. If you were charged, contact support with your reference.",
    };
  }
}

const LOOK = {
  success: {
    Icon: CheckCircle2,
    badge: "Payment successful",
    title: "Your order is confirmed",
    tone: "text-green",
    ring: "border-green/30",
    chip: "border-green/35 bg-green/10 text-green",
  },
  failed: {
    Icon: XCircle,
    badge: "Payment failed",
    title: "Payment not completed",
    tone: "text-coral",
    ring: "border-coral/30",
    chip: "border-coral/35 bg-coral/10 text-coral",
  },
  pending: {
    Icon: Clock,
    badge: "Payment pending",
    title: "We’re still checking",
    tone: "text-gold",
    ring: "border-gold/30",
    chip: "border-gold/35 bg-gold/10 text-gold",
  },
} as const;

const linkPrimary =
  "inline-flex items-center  justify-center max-sm:w-full rounded-full bg-green px-7 py-3 font-display text-sm font-bold uppercase tracking-wide text-navy-deep transition hover:opacity-90";
const linkGhost =
  "inline-flex items-center max-sm:w-full justify-center rounded-full border border-cream/25 px-7 py-3 text-sm font-semibold text-cream transition hover:bg-cream/10";

function ResultCard({
  outcome,
  message,
  reference,
}: {
  outcome: Outcome;
  message: string;
  reference?: string;
}) {
  const look = LOOK[outcome];
  const { Icon } = look;

  return (
    <div
      className={`w-full rounded-3xl border bg-navy-deep/80 p-8 text-center backdrop-blur-md ${look.ring}`}
    >
      <span
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.08em] ${look.chip}`}
      >
        <Icon className="size-4" aria-hidden /> {look.badge}
      </span>

      <h1 className={`mt-5 font-display text-3xl font-bold ${look.tone}`}>
        {look.title}
      </h1>
      <p className="mt-3 text-cream/90">{message}</p>

      {reference ? (
        <p className="mt-5 break-all font-mono text-xs text-cream-muted">
          Reference: {reference}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {outcome === "success" ? (
          <>
            <Link href="/" className={linkPrimary}>
              Back to Civic Play
            </Link>
            <Link href="/play" className={linkGhost}>
              Play the quiz
            </Link>
          </>
        ) : outcome === "pending" && reference ? (
          <>
            <Link
              href={`/payment/callback?reference=${reference}`}
              className={linkPrimary}
            >
              Check again
            </Link>
            <Link href="/payment" className={linkGhost}>
              Back to the card packs
            </Link>
          </>
        ) : (
          <>
            <p className="w-full text-sm text-cream/80 sm:w-auto">
              Not charged? Try again, or pay by bank transfer.
            </p>
            <Link href="/payment" className={linkPrimary}>
              Return to payment
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default async function PaymentCallbackPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const reference = pickReference(await searchParams);

  if (!reference) {
    return (
      <PaymentShell>
        <ResultCard
          outcome="failed"
          message="We didn’t get a valid payment reference, so there’s nothing to check."
        />
      </PaymentShell>
    );
  }

  const { outcome, message } = await resolvePayment(reference);

  return (
    <PaymentShell>
      <ResultCard outcome={outcome} message={message} reference={reference} />
    </PaymentShell>
  );
}
