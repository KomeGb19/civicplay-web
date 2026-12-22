/**
 * Payment references look like: civic_1797848806232_5f2y8yw4
 * (see initialize route). Validating them stops junk from reaching
 * Paystack or the database.
 */
export const PAYMENT_REF_RE = /^civic_\d{10,}_[a-z0-9]{1,12}$/;

export function isPaymentReference(value: unknown): value is string {
  return typeof value === "string" && PAYMENT_REF_RE.test(value);
}

type Param = string | string[] | undefined;

const toList = (v: Param) => (Array.isArray(v) ? v : v ? [v] : []);

/**
 * Pulls the payment reference out of the callback URL's query string.
 *
 * Paystack appends `trxref` and `reference` to whatever callback URL it is
 * given. If that URL already carries `?reference=...`, the query ends up with
 * `reference` twice, and Next.js hands the page an ARRAY, not a string.
 * This accepts either shape and returns the first valid reference.
 */
export function pickReference(
  params: Record<string, Param>,
): string | null {
  const candidates = [...toList(params.reference), ...toList(params.trxref)];
  return candidates.find(isPaymentReference) ?? null;
}