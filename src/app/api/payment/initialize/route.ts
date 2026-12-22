import { NextResponse } from "next/server";
import { z } from "zod";
import { CARD_PACKS } from "@/components/payment/packs";
import { connectDb } from "@/lib/db";
import { initializeTransaction } from "@/lib/paystack";
import { Payment } from "@/models/Payment";

// Only what we need from the browser. Prices and totals are NOT trusted:
// the server rebuilds them from CARD_PACKS below.
const LineItemSchema = z.object({
  packId: z.string(),
  quantity: z.number().int().min(1).max(100),
});

const BodySchema = z.object({
  name: z.string().min(1, "Name is required").max(120),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required").max(30),
  lineItems: z.array(LineItemSchema).nonempty("At least one item is required"),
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

  const { name, email, phone } = parsed.data;

  // Rebuild the order from our own price list.
  const lineItems = [];
  let grandTotalKobo = 0;
  for (const item of parsed.data.lineItems) {
    const pack = CARD_PACKS.find((p) => p.id === item.packId);
    if (!pack) {
      return NextResponse.json({ error: "Unknown pack" }, { status: 400 });
    }
    const subtotalKobo = pack.priceKobo * item.quantity;
    grandTotalKobo += subtotalKobo;
    lineItems.push({
      packId: pack.id,
      packName: pack.name,
      decks: pack.decks,
      quantity: item.quantity,
      unitPriceKobo: pack.priceKobo,
      subtotalKobo,
    });
  }

  await connectDb();

  // Idempotency key: build a unique reference before talking to Paystack.
  const reference = `civic_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

  try {
    const baseUrl = getBaseUrl();
    // No ?reference= here. Paystack adds reference and trxref itself, and
    // adding our own made the callback receive `reference` twice.
    const callbackUrl = `${baseUrl}/payment/callback`;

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