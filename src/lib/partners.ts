"use client";

export async function submitPartnershipInquiry(data: {
  name: string;
  email: string;
  organization: string;
  partnershipType: string;
  heardAbout: string;
}): Promise<void> {
  const res = await fetch("/api/partners", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: string;
    } | undefined;
    throw new Error(body?.error ?? "Failed to submit partnership inquiry");
  }
}
