import { redirect } from "next/navigation";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Short, shareable payment link: civicplay.ng/donate
 * Sends people to the site with the donate card open, keeping any
 * tracking parameters (utm_source and so on).
 */
export default async function PaymentPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const incoming = await searchParams;
  const next = new URLSearchParams();

  for (const [key, value] of Object.entries(incoming)) {
    if (typeof value === "string") next.set(key, value);
    else if (Array.isArray(value)) value.forEach((v) => next.append(key, v));
  }
  next.set("payment", "1");

  redirect(`/?${next.toString()}`);
}
