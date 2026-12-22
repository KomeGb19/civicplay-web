import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { PartnerInquiry } from "@/models/PartnerInquiry";

const BodySchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  organization: z.string().optional(),
  partnershipType: z.string().min(1, "Partnership type is required"),
  heardAbout: z.string().min(1, "Please select how you heard about us"),
});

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
      {
        error: "Invalid submission",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    await connectDb();

    const inquiry = await PartnerInquiry.create({
      name: parsed.data.name.trim(),
      email: parsed.data.email.toLowerCase().trim(),
      organization:
        (parsed.data.organization ?? "").trim() || undefined,
      partnershipType: parsed.data.partnershipType.trim(),
      heardAbout: parsed.data.heardAbout,
    });

    return NextResponse.json({ ok: true, id: inquiry._id }, { status: 201 });
  } catch (error) {
    console.error("partners POST failed", error);
    return NextResponse.json(
      { error: "Could not save partnership inquiry" },
      { status: 500 },
    );
  }
}
