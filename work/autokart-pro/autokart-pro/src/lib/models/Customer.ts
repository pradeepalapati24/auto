import { Schema, models, model } from "mongoose";

export interface ICustomer {
  _id: string;
  shopId: string;
  name: string;
  phone: string;
  vehicleNumber?: string;
  address?: string;
  gstNumber?: string;
  photoUrl?: string;
  pendingAmount: number;
  rewardPoints: number;
  notes?: string;
  createdAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    shopId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    phone: { type: String, required: true, index: true },
    vehicleNumber: String,
    address: String,
    gstNumber: String,
    photoUrl: String,
    pendingAmount: { type: Number, default: 0 },
    rewardPoints: { type: Number, default: 0 },
    notes: String,
  },
  { timestamps: true }
);

CustomerSchema.index({ shopId: 1, phone: 1 }, { unique: true });

export default models.Customer || model<ICustomer>("Customer", CustomerSchema);
