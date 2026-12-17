/**
 * Paystack client helpers for the Civic Play card-pack checkout.
 *
 * Uses the server-side initialize + verify flow:
 *   1. POST /transaction/initialize  → get authorization_url + reference
 *   2. Redirect customer to Paystack hosted checkout
 *   3. Paystack redirects back to our callback page
 *   4. GET  /transaction/verify/:reference → confirm status server-side
 *
 * Paystack amounts are in kobo (₦1 = 100 kobo).
 */

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_PUBLIC_KEY = process.env.PAYSTACK_PUBLIC_KEY;
const PAYSTACK_BASE = "https://api.paystack.co";

if (!PAYSTACK_SECRET_KEY) {
  console.warn(
    "[paystack] PAYSTACK_SECRET_KEY is not set — payments will fail until configured.",
  );
}

export interface PaystackInitializeInput {
  amountKobo: number;
  email: string;
  currency?: string;
  reference?: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}

export interface PaystackInitializeData {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export interface PaystackVerifyData {
  status: string; // "success" | "failed" | "abandoned"
  amount: number; // kobo
  reference: string;
  currency: string;
  customer: { email?: string; name?: string };
  paid_at?: string | null;
  gateway_response: string;
  channel?: string;
}

class PaystackError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = "PaystackError";
  }
}

async function paystackFetch(path: string, init?: RequestInit) {
  if (!PAYSTACK_SECRET_KEY) {
    throw new PaystackError("PAYSTACK_SECRET_KEY is not configured");
  }

  const res = await fetch(`${PAYSTACK_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    throw new PaystackError(
      `Paystack API error (${res.status})`,
      res.status,
      body,
    );
  }

  return body as { status: boolean; message: string; data: unknown };
}

/**
 * Initialize a Paystack transaction. Returns the checkout URL and reference.
 */
export async function initializeTransaction(
  input: PaystackInitializeInput,
): Promise<PaystackInitializeData> {
  const amountKobo = Math.round(input.amountKobo);
  if (amountKobo <= 0) {
    throw new PaystackError("Amount must be greater than zero");
  }

  const reference =
    input.reference ?? `civic_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

  const body = {
    amount: amountKobo,
    email: input.email,
    currency: input.currency ?? "NGN",
    reference,
    callback_url: input.callbackUrl,
    metadata: input.metadata,
  };

  const result = await paystackFetch("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify(body),
  });

  const data = result.data as PaystackInitializeData;
  if (!data?.authorization_url || !data?.reference) {
    throw new PaystackError("Paystack initialize returned no authorization URL", undefined, result);
  }

  return data;
}

/**
 * Verify a Paystack transaction by reference. Returns the verified data.
 */
export async function verifyTransaction(reference: string): Promise<PaystackVerifyData> {
  const result = await paystackFetch(`/transaction/verify/${encodeURIComponent(reference)}`, {
    method: "GET",
  });

  const data = result.data as PaystackVerifyData;
  if (!data?.reference) {
    throw new PaystackError("Paystack verify returned no reference", undefined, result);
  }

  return data;
}

/**
 * Paystack public key for client-side use (if ever needed).
 */
export function getPaystackPublicKey(): string | undefined {
  return PAYSTACK_PUBLIC_KEY;
}

export { PaystackError };
