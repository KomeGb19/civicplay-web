import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { Payment } from "@/models/Payment";
import { initializeTransaction } from "@/lib/paystack";

const LineItemSchema = z.object({
  packId: z.string(),
  packName: z.string(),
  decks: z.number().int().nonnegative(),
  quantity: z.number().int().nonnegative(),
  unitPriceKobo: z.number().int().nonnegative(),
  subtotalKobo: z.number().int().nonnegative(),
});

const BodySchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  lineItems: z.array(LineItemSchema).nonempty("At least one item is required"),
  grandTotalKobo: z.number().int().positive("Total must be greater than zero"),
});

function getBaseUrl(): string {
  const raw =
    process.env.NEXTAUTH_URL ||
    process.env.AUTH_URL ||
    process.env.VERCEL_URL;
  if (!raw) {
    throw new Error(
      "Missing NEXTAUTH_URL / AUTH_URL / VERCEL_URL — cannot build callback URL",
    );
  }
  let base = raw.replace(/\/$/, "");
  // VERCEL_URL is a bare hostname; ensure a scheme is present.
  if (!/^https?:\/\//i.test(base)) {
    base = `https://${base}`;
  }
  return base;
}

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { name, email, phone, lineItems, grandTotalKobo } = parsed.data;

  await connectDb();

  // Idempotency key: build a unique reference before talking to Paystack.
  const reference = `civic_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

  try {
    const baseUrl = getBaseUrl();
    const callbackUrl = `${baseUrl}/payment/callback?reference=${reference}`;

    // Create the order record as pending.
    await Payment.create({
      reference,
      amountKobo: grandTotalKobo,
      currency: "NGN",
      status: "pending",
      customer: { name, email, phone },
      lineItems,
      grandTotalKobo,
      paystackAccessCode: null,
      paidAt: null,
    });

    // Initialize with Paystack.
    const { authorization_url, access_code } = await initializeTransaction({
      amountKobo: grandTotalKobo,
      email,
      reference,
      callbackUrl,
      currency: "NGN",
      metadata: {
        customer_name: name,
        customer_phone: phone,
        lineItems,
        orderReference: reference,
      },
    });

    // Store the access code returned by Paystack.
    await Payment.findOneAndUpdate(
      { reference },
      { paystackAccessCode: access_code ?? null },
    );

    return NextResponse.json({
      ok: true,
      reference,
      authorization_url,
    });
  } catch (error) {
    console.error("payment initialize failed:", error);
    return NextResponse.json(
      { error: "Payment initialization failed" },
      { status: 500 },
    );
  }
}
