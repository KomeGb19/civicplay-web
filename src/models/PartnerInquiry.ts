import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const PartnerInquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    organization: { type: String, trim: true },
    partnershipType: { type: String, required: true, trim: true },
    heardAbout: { type: String, required: true, trim: true },
    source: { type: String, default: "website" },
  },
  { timestamps: true },
);

export type PartnerInquiryDocument = InferSchemaType<typeof PartnerInquirySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const PartnerInquiry: Model<PartnerInquiryDocument> =
  mongoose.models.PartnerInquiry ??
  mongoose.model<PartnerInquiryDocument>("PartnerInquiry", PartnerInquirySchema);
