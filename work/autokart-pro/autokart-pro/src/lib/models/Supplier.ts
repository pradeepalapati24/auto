import { Schema, models, model } from "mongoose";

export interface ISupplier {
  _id: string;
  shopId: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SupplierSchema = new Schema<ISupplier>(
  {
    shopId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: String,
    email: String,
    address: String,
    gstNumber: String,
    notes: String,
  },
  { timestamps: true }
);

SupplierSchema.index({ shopId: 1, name: 1 });

export default models.Supplier || model<ISupplier>("Supplier", SupplierSchema);
