import { Schema, models, model } from "mongoose";

export interface IPurchaseItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface IPurchase {
  _id: string;
  shopId: string;
  supplierId?: string;
  supplierName: string;
  invoiceNumber: string;
  billDate: Date;
  items: IPurchaseItem[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paymentMethod: "cash" | "upi" | "card" | "credit";
  createdBy: string;
  createdAt: Date;
}

const PurchaseItemSchema = new Schema<IPurchaseItem>(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { _id: false }
);

const PurchaseSchema = new Schema<IPurchase>(
  {
    shopId: { type: String, required: true, index: true },
    supplierId: String,
    supplierName: { type: String, required: true },
    invoiceNumber: { type: String, required: true },
    billDate: { type: Date, required: true, default: Date.now },
    items: { type: [PurchaseItemSchema], default: [] },
    subtotal: { type: Number, required: true },
    gstAmount: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ["cash", "upi", "card", "credit"], default: "cash" },
    createdBy: { type: String, required: true },
  },
  { timestamps: true }
);

PurchaseSchema.index({ shopId: 1, invoiceNumber: 1 }, { unique: true });

export default models.Purchase || model<IPurchase>("Purchase", PurchaseSchema);
