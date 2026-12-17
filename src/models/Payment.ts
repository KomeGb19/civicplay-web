import mongoose, { Schema, type Model } from "mongoose";

export interface PaymentLineItem {
  packId: string;
  packName: string;
  decks: number;
  quantity: number;
  unitPriceKobo: number;
  subtotalKobo: number;
}

export interface PaymentDoc {
  _id: string;
  reference: string;
  amountKobo: number;
  currency: string;
  status: "pending" | "success" | "failed" | "abandoned";
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  lineItems: PaymentLineItem[];
  grandTotalKobo: number;
  paystackAccessCode?: string | null;
  paidAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<PaymentDoc>(
  {
    reference: { type: String, required: true, unique: true, index: true },
    amountKobo: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "NGN" },
    status: {
      type: String,
      required: true,
      enum: ["pending", "success", "failed", "abandoned"],
      default: "pending",
      index: true,
    },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    lineItems: [
      {
        packId: { type: String, required: true },
        packName: { type: String, required: true },
        decks: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 0 },
        unitPriceKobo: { type: Number, required: true },
        subtotalKobo: { type: Number, required: true },
      },
    ],
    grandTotalKobo: { type: Number, required: true, min: 0 },
    paystackAccessCode: { type: String, default: null },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

export const Payment: Model<PaymentDoc> =
  (mongoose.models.Payment as Model<PaymentDoc> | undefined) ??
  mongoose.model<PaymentDoc>("Payment", PaymentSchema);
