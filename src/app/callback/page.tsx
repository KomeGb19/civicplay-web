import { redirect } from "next/navigation";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Paystack's dashboard callback URL is https://civicplay.ng/callback, but the
 * real page lives at /payment/callback. This forwards people (and the
 * reference Paystack appends) to the right place.
 */
export default async function CallbackRedirect({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const incoming = await searchParams;
  const qs = new URLSearchParams();

  for (const [key, value] of Object.entries(incoming)) {
    if (typeof value === "string") qs.append(key, value);
    else if (Array.isArray(value)) value.forEach((v) => qs.append(key, v));
  }

  const query = qs.toString();
  redirect(query ? `/payment/callback?${query}` : "/payment/callback");
}
