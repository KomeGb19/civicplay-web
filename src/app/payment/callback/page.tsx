import type { Metadata } from "next";
import { connectDb } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { verifyTransaction } from "@/lib/paystack";

export const metadata: Metadata = {
  title: "Payment Status — Civic Play",
  description: "Your Civic Play card pack order payment result.",
};

const pageStyle: React.CSSProperties = {
  fontFamily: "ui-sans-serif, system-ui, sans-serif",
  background: "#0b1220",
  color: "#f7f1e4",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "100px 0px 500px 450px",
  minHeight: "100vh",
  padding: "1.5rem",
};

const cardStyle: React.CSSProperties = {
  maxWidth: 420,
  width: "100%",
  padding: "2.5rem 2rem",
  borderRadius: "1rem",
  background: "#101b2d",
  border: "1px solid #2a3a50",
  textAlign: "center",
  boxShadow: "0 20px 60px -20px rgba(6, 20, 38, 0.85)",
};

const badgeBase: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.5rem",
  padding: "0.35rem 1rem",
  borderRadius: "999px",
  fontWeight: 700,
  fontSize: "0.85rem",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  marginBottom: "1rem",
};

export default async function PaymentCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;

  if (!reference) {
    return (
      <html>
        <body style={pageStyle}>
          <h1>Payment callback</h1>
          <p>No payment reference was provided.</p>
        </body>
      </html>
    );
  }

  await connectDb();

  let status: "success" | "failed" = "failed";
  let message = "Payment could not be verified.";

  try {
    const verified = await verifyTransaction(reference);

    const order = await Payment.findOne({ reference }).lean();
    if (!order) {
      message = "Order not found for this reference.";
      status = "failed";
    } else if (verified.status === "success") {
      await Payment.findOneAndUpdate(
        { reference },
        {
          status: "success",
          paidAt: new Date(),
        },
      );
      status = "success";
      message = "Payment successful! Your order is confirmed.";
    } else {
      await Payment.findOneAndUpdate(
        { reference },
        {
          status: "failed",
        },
      );
      status = "failed";
      message = `Payment not completed: ${verified.gateway_response || "unknown reason"}`;
    }
  } catch (error) {
    console.error("payment verify failed:", error);
    message =
      "Payment verification failed. Please contact support if you were charged.";
    status = "failed";
  }

  const ok = status === "success";

  const badgeStyle: React.CSSProperties = ok
    ? {
        ...badgeBase,
        background: "rgba(46, 229, 157, 0.12)",
        color: "#2ee59d",
        border: "1px solid rgba(46, 229, 157, 0.35)",
      }
    : {
        ...badgeBase,
        background: "rgba(240, 80, 90, 0.12)",
        color: "#fb505a",
        border: "1px solid rgba(240, 80, 90, 0.35)",
      };

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>
          {ok ? "Payment Successful" : "Payment Failed"} — Civic Play
        </title>
      </head>
      <body style={pageStyle}>
        <div style={cardStyle}>
          <div style={badgeStyle}>
            {ok ? "Payment successful" : "Payment failed"}
          </div>
          <h1
            style={{
              margin: "0 0 0.5rem",
              fontSize: "1.5rem",
              lineHeight: "1.25",
              color: ok ? "#2ee59d" : "#fb505a",
            }}
          >
            {ok ? "Your order is confirmed 🎉" : "Payment not completed"}
          </h1>
          <p
            style={{
              color: "#a8b3c8",
              margin: "0 0 1.5rem",
              lineHeight: "1.5",
              fontSize: "0.95rem",
            }}
          >
            {message}
          </p>
          <p
            style={{
              fontFamily: "ui-monospace, SFMono-Regular, monospace",
              fontSize: "0.8rem",
              color: "#6f7d99",
              wordBreak: "break-all",
            }}
          >
            Reference: {reference}
          </p>
          {ok ? (
            <p style={{ color: "#a8b3c8", marginTop: "1rem" }}>
              Thank you for your purchase. Your Civic Play card packs are on
              their way.
            </p>
          ) : (
            <>
              <p style={{ color: "#a8b3c8", marginTop: "1rem" }}>
                Not charged? Try again or use bank transfer.
              </p>
              <a
                href="/payment"
                style={{
                  color: "#2ee59d",
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                Return to payment
              </a>
            </>
          )}
        </div>
      </body>
    </html>
  );
}
