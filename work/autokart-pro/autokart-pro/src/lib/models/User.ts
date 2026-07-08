import mongoose, { Schema, models, model } from "mongoose";

export interface IUser {
  _id: string;
  email: string;
  password: string;
  role: "owner" | "manager" | "employee" | "cashier";

  // Shop profile (owned by the "owner" user, shared across staff via shopId)
  shopId: string;
  shopName: string;
  ownerName: string;
  phone?: string;
  address?: string;
  gstNumber?: string;
  upiId?: string;
  logoUrl?: string;
  bannerUrl?: string;

  theme?: "light" | "dark";
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["owner", "manager", "employee", "cashier"],
      default: "owner",
    },
    shopId: { type: String, required: true, index: true },
    shopName: { type: String, required: true },
    ownerName: { type: String, required: true },
    phone: String,
    address: String,
    gstNumber: String,
    upiId: String,
    logoUrl: String,
    bannerUrl: String,
    theme: { type: String, enum: ["light", "dark"], default: "light" },
  },
  { timestamps: true }
);

export default models.User || model<IUser>("User", UserSchema);
